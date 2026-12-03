import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { designSpecFromGemini, generateGeminiBrief, geminiConfigured, listGeminiModels, probeGeminiModelsQuota, testGemini, generateGeminiImage, chatGemini } from './geminiStudio.js';
import {
  buildAppSpec,
  tryEnrichSpecWithAi,
  analyzeRequirementPlan,
  applyDesignPrompt,
  generateUiPreviewHtml,
  generateWindowsWinFormsCode,
  generateAndroidKotlinProject,
  generateWebAppFiles,
} from './appGenerators.js';

const execFileAsync = promisify(execFile);

export const DEFAULT_PROJECTS_DIR = path.resolve(process.cwd(), 'projects');
export const DEFAULT_APK_START_EXE =
  process.env.MRT_APK_START_EXE || path.resolve(process.cwd(), 'ApkStart', 'ApkStart.exe');

// LOCAL-ONLY: while building, nothing may reach GitHub (push, gh workflow, gh auth). Set MRT_LOCAL_ONLY=0 to re-enable.
export const LOCAL_ONLY = process.env.MRT_LOCAL_ONLY !== '0';
const LOCAL_ONLY_MSG =
  'Chế độ CHỈ LOCALHOST đang bật: đã ngắt mọi kết nối GitHub (push, Cloud Build, Releases). Build & test hoàn toàn trên máy này.';

function assertGithubAllowed() {
  if (LOCAL_ONLY) {
    const err = new Error(LOCAL_ONLY_MSG);
    err.statusCode = 403;
    throw err;
  }
}

function toSlug(name) {
  const s = (name || 'mrt-app')
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 36);
  return s || 'mrt-app';
}

// Tên dự án chuẩn: bỏ hậu tố nền tảng ở cuối tên (VD "SmartPOS (Android +
// Windows)") để cùng 1 dự án — dù người dùng gõ tên có hay không có hậu tố —
// luôn ra cùng 1 slug và cùng 1 thư mục, thay vì 2 mục trùng trong danh sách
// dự án đã lưu. Chỉ bỏ khi trong ngoặc toàn là tên nền tảng; "(Beta)",
// "(v2)"... được giữ nguyên. Lặp để xử lý tên có 2 hậu tố chồng nhau.
const PLATFORM_WORDS = new Set(['android', 'windows', 'web', 'ios']);
export function canonicalProjectName(name) {
  let clean = String(name || '').trim();
  for (let i = 0; i < 3; i++) {
    const m = clean.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    if (!m) break;
    const inner = m[2].trim();
    if (!inner) break;
    const parts = inner.split(/[^A-Za-z]+/).filter(Boolean);
    if (parts.length === 0) break;
    if (!parts.every((p) => PLATFORM_WORDS.has(p.toLowerCase()))) break;
    const base = m[1].trim();
    if (!base) break;
    clean = base;
  }
  return clean;
}

function toSafeIdentifier(slug) {
  const pascal = slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
  if (!pascal) return 'MrtApp';
  return /^[0-9]/.test(pascal) ? `App${pascal}` : pascal;
}

function resolveProjectDir(slug, baseDir = DEFAULT_PROJECTS_DIR) {
  const clean = String(slug || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-_]{0,60}$/.test(clean)) {
    throw new Error(`Slug dự án không hợp lệ: ${slug}`);
  }
  const root = path.resolve(baseDir);
  const target = path.resolve(root, clean);
  if (!target.startsWith(root + path.sep)) {
    throw new Error('Đường dẫn dự án nằm ngoài thư mục cho phép.');
  }
  return { root, target, slug: clean };
}

async function runTool(cmd, args, cwd = process.cwd(), timeout = 120000) {
  try {
    const isWinBat = process.platform === 'win32' && /\.(bat|cmd)$/i.test(cmd);
    const execCmd = isWinBat ? 'cmd.exe' : cmd;
    const execArgs = isWinBat ? ['/c', cmd, ...args] : args;
    const { stdout, stderr } = await execFileAsync(execCmd, execArgs, {
      cwd,
      timeout,
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024,
    });
    return { ok: true, stdout: stdout.trim(), stderr: stderr.trim() };
  } catch (err) {
    return {
      ok: false,
      stdout: (err.stdout || '').toString().trim(),
      stderr: (err.stderr || err.message || '').toString().trim(),
    };
  }
}

async function pathExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function findGradleExecutable() {
  const pathCheck = await runTool('gradle', ['--version'], process.cwd(), 15000);
  if (pathCheck.ok) {
    return 'gradle';
  }

  const userHome = process.env.USERPROFILE || process.env.HOME || '';
  if (!userHome) return null;

  const distsDir = path.join(userHome, '.gradle', 'wrapper', 'dists');
  if (!(await pathExists(distsDir))) return null;

  let entries = [];
  try {
    entries = await fs.readdir(distsDir, { withFileTypes: true });
  } catch {
    return null;
  }

  const preferredOrder = ['gradle-8.9-bin', 'gradle-8.13-bin', 'gradle-8.14.3-bin'];
  const distNames = entries
    .filter((e) => e.isDirectory() && /^gradle-8\./.test(e.name))
    .map((e) => e.name)
    .sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return b.localeCompare(a);
    });

  const binName = process.platform === 'win32' ? 'gradle.bat' : 'gradle';
  for (const distName of distNames) {
    const distPath = path.join(distsDir, distName);
    let subEntries = [];
    try {
      subEntries = await fs.readdir(distPath, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const hashDir of subEntries) {
      if (!hashDir.isDirectory()) continue;
      const hashPath = path.join(distPath, hashDir.name);
      let innerEntries = [];
      try {
        innerEntries = await fs.readdir(hashPath, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const inner of innerEntries) {
        if (!inner.isDirectory()) continue;
        const candidate = path.join(hashPath, inner.name, 'bin', binName);
        if (await pathExists(candidate)) {
          return candidate;
        }
      }
    }
  }
  return null;
}

function escapeCSharp(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractBullets(description) {
  const parts = String(description || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);
  if (parts.length > 0) return parts.slice(0, 6);
  return ['Quản lý dữ liệu trung tâm', 'Đồng bộ thời gian thực', 'Báo cáo & bảo hành SLA'];
}

async function findAntigravityExecutable() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    localAppData ? path.join(localAppData, 'Programs', 'Antigravity IDE', 'bin', 'antigravity-ide.cmd') : '',
    localAppData ? path.join(localAppData, 'Programs', 'Antigravity IDE', 'Antigravity IDE.exe') : '',
    localAppData ? path.join(localAppData, 'Programs', 'antigravity', 'Antigravity.exe') : '',
  ].filter(Boolean);

  for (const cand of candidates) {
    if (await pathExists(cand)) return cand;
  }
  for (const cmd of ['antigravity-ide', 'antigravity', 'agy', 'code']) {
    const chk = await runTool(process.platform === 'win32' ? 'where' : 'which', [cmd], process.cwd(), 5000);
    if (chk.ok && chk.stdout) {
      return chk.stdout.split(/\r?\n/)[0].trim();
    }
  }
  return '';
}

export async function getToolchainStatus(baseDir = DEFAULT_PROJECTS_DIR) {
  const [gitRes, ghRes, dotnetRes, nodeRes, gradleExe, antigravityExe] = await Promise.all([
    runTool('git', ['--version']),
    LOCAL_ONLY ? Promise.resolve({ ok: false, stdout: '', stderr: '' }) : runTool('gh', ['auth', 'status']),
    runTool('dotnet', ['--version']),
    runTool('node', ['-v']),
    findGradleExecutable(),
    findAntigravityExecutable(),
  ]);

  const localAppData = process.env.LOCALAPPDATA || '';
  const androidSdkCandidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    localAppData ? path.join(localAppData, 'Android', 'Sdk') : '',
  ].filter(Boolean);

  let androidSdkPath = '';
  for (const cand of androidSdkCandidates) {
    if (await pathExists(cand)) {
      androidSdkPath = cand;
      break;
    }
  }

  let githubUser = null;
  const ghOut = `${ghRes.stdout}\n${ghRes.stderr}`;
  const userMatch = ghOut.match(/Logged in to github\.com account\s+([^\s(]+)/i);
  if (userMatch) githubUser = userMatch[1];

  return {
    projectsDir: path.resolve(baseDir),
    git: { ok: gitRes.ok, version: gitRes.stdout },
    localOnly: LOCAL_ONLY,
    github: { ok: ghRes.ok && Boolean(githubUser), user: githubUser, disabled: LOCAL_ONLY },
    dotnet: { ok: dotnetRes.ok, version: dotnetRes.stdout },
    node: { ok: nodeRes.ok, version: nodeRes.stdout },
    androidSdk: { ok: Boolean(androidSdkPath), path: androidSdkPath },
    gradle: { ok: Boolean(gradleExe), path: gradleExe || '' },
    antigravity: { ok: Boolean(antigravityExe), path: antigravityExe || '' },
  };
}

export async function analyzeProjectRequirement({
  name,
  description = '',
  platforms = ['windows', 'android'],
  warrantyMonths = 24,
  revisionNote = '',
  previousBlueprint = null,
  geminiApiKey = '',
  providerConfig = null,
} = {}) {
  const cleanName = (name || 'MRT Smart App').trim();
  const slug = toSlug(cleanName);
  const blueprint = await analyzeRequirementPlan({
    name: cleanName,
    description,
    platforms,
    warrantyMonths,
    revisionNote,
    previousBlueprint,
    geminiApiKey,
    providerConfig,
  });
  return {
    ok: true,
    slug,
    blueprint,
    analyzedAt: blueprint.analyzedAt,
    analysisSource: blueprint.analysisSource || 'rule-based',
    analysisProvider: blueprint.analysisProvider || '',
    analysisModel: blueprint.analysisModel || '',
    logs: [
      `[AI-ANALYST] ${blueprint.analystAgent.name} (${blueprint.analystAgent.code}) đã phân loại domain: ${blueprint.domainLabel}`,
      `[AI-PLAN] Đề xuất ${blueprint.programmingDirection.length} hướng lập trình & ${blueprint.uiSpec.screens.length} màn hình UI (v${blueprint.revisionNumber}).`,
    ],
  };
}

function buildProgrammingPlanMarkdown(cleanName, blueprint, platList) {
  const dirLines = (blueprint?.programmingDirection || []).map((d, i) => `${i + 1}. ${d}`).join('\n');
  const modLines = (blueprint?.modules || []).map((m) => `- **${m.name}** (${m.owner}): ${m.detail}`).join('\n');
  const scrLines = (blueprint?.uiSpec?.screens || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
  const revLines = (blueprint?.revisionHistory || [])
    .map((r) => `- **v${r.revision}** (${r.at}): ${r.note} — _${r.summary}_`)
    .join('\n');
  return (
    `# Kế hoạch & Hướng Lập Trình — ${cleanName}\n\n` +
    `- **AI Phân tích**: ${blueprint?.analystAgent?.name || 'Minh Thư'} (${blueprint?.analystAgent?.code || 'AGENT-BA-02'})\n` +
    `- **Kiến trúc sư**: ${blueprint?.architectAgent?.name || 'Huy Hoàng'} (${blueprint?.architectAgent?.code || 'AGENT-ARC-04'})\n` +
    `- **UX/UI**: ${blueprint?.uxAgent?.name || 'Quốc Anh'} (${blueprint?.uxAgent?.code || 'AGENT-UX-03'})\n` +
    `- **Domain**: ${blueprint?.domainLabel || 'General'} (\`${blueprint?.domain || ''}\`)\n` +
    `- **Nền tảng**: ${platList.join(', ')}\n` +
    `- **Phiên bản thiết kế**: v${blueprint?.revisionNumber || 1} (Theme: ${blueprint?.uiSpec?.theme || 'dark'})\n\n` +
    `## Tóm tắt bài toán\n${blueprint?.problemSummary || cleanName}\n\n` +
    `## Hướng lập trình cụ thể\n${dirLines}\n\n` +
    `## Module & Phân công AI Agent\n${modLines}\n\n` +
    `## Màn hình giao diện\n${scrLines}\n\n` +
    `## Lịch sử chỉnh sửa\n${revLines || '- Khởi tạo v1'}\n`
  );
}

function buildHandoffTimelineMarkdown(cleanName, handoffs = []) {
  const rows =
    Array.isArray(handoffs) && handoffs.length > 0
      ? handoffs
          .map(
            (h, idx) =>
              `| ${idx + 1} | ${h.timeStr || h.at || '-'} | ${h.from || '-'} → ${h.to || '-'} | ${h.stage || h.action || '-'} | ${h.durationLabel || '-'} | ${h.status || 'DONE'} |`
          )
          .join('\n')
      : '| 1 | Khởi tạo | Leader MRT → AI Team | Khởi tạo & scaffold | - | DONE |';
  return (
    `# Lịch sử Thời gian Bàn giao — ${cleanName}\n\n` +
    `| # | Thời gian | Bàn giao | Nội dung | Thời lượng | Trạng thái |\n` +
    `|---|---|---|---|---|---|\n` +
    rows +
    '\n'
  );
}

export async function scaffoldProject({
  name,
  platforms = ['windows', 'android'],
  description = '',
  warrantyMonths = 24,
  slugOverride = null,
  geminiApiKey = '',
  blueprint = null,
  handoffs = [],
  baseDir = DEFAULT_PROJECTS_DIR,
}) {
  const cleanName = (name || 'MRT Smart App').trim();
  // Slug + tên lưu trong meta lấy từ tên chuẩn (đã bỏ hậu tố nền tảng) để
  // cùng 1 dự án không tạo 2 thư mục khác nhau chỉ vì tên gõ có/không có
  // "(Android + Windows)". Nội dung tài liệu/mã nguồn vẫn dùng tên gốc.
  const canonicalName = canonicalProjectName(cleanName);
  const slug = slugOverride ? resolveProjectDir(slugOverride, baseDir).slug : toSlug(canonicalName);
  const { target: projectDir } = resolveProjectDir(slug, baseDir);
  const safeId = toSafeIdentifier(slug);
  const pkgSlug = slug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp';
  const platList = Array.isArray(platforms) && platforms.length > 0 ? platforms : ['windows'];
  const createdFiles = [];
  const logs = [];

  let existingMeta = null;
  const metaFilePath = path.join(projectDir, 'project.meta.json');
  if (await pathExists(metaFilePath)) {
    try {
      existingMeta = JSON.parse(await fs.readFile(metaFilePath, 'utf8'));
    } catch {
      existingMeta = null;
    }
  }

  // A NEW requirement must never inherit the blueprint of an older project that shares the slug.
  // Revisions pass their evolved blueprint explicitly (reviseProject), so no implicit reuse here.
  const resolvedBlueprint =
    blueprint ||
    (await analyzeRequirementPlan({
      name: cleanName,
      description,
      platforms: platList,
      warrantyMonths,
      previousBlueprint: null,
      geminiApiKey,
    }));

  const isRevisionRun = Number(resolvedBlueprint.revisionNumber) > 1;
  if (existingMeta && !isRevisionRun) {
    // Fresh requirement on a reused slug: clear stale outputs/previews from the old project
    await fs.rm(path.join(projectDir, 'release'), { recursive: true, force: true });
    await fs.rm(path.join(projectDir, 'ui-preview'), { recursive: true, force: true });
    existingMeta = null;
  }

  const preliminarySpec = buildAppSpec({
    name: cleanName,
    slug,
    safeId,
    pkgSlug,
    description,
    platforms: platList,
    warrantyMonths,
    blueprint: resolvedBlueprint,
  });
  const aiSpec = await tryEnrichSpecWithAi({
    name: cleanName,
    description,
    domain: preliminarySpec.domain,
    geminiApiKey,
  });
  const spec = buildAppSpec({
    name: cleanName,
    slug,
    safeId,
    pkgSlug,
    description,
    platforms: platList,
    warrantyMonths,
    aiSpec,
    blueprint: resolvedBlueprint,
  });
  const bullets = spec.bullets;
  logs.push(
    `[SPEC] Phân loại ứng dụng: ${spec.domainLabel} (${spec.domain}) • v${resolvedBlueprint.revisionNumber || 1}${aiSpec ? ' + AI Gemini Spec' : ''}`
  );

  await fs.mkdir(projectDir, { recursive: true });
  await fs.mkdir(path.join(projectDir, 'docs'), { recursive: true });

  const writeProjFile = async (relPath, content) => {
    const full = path.join(projectDir, relPath);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content, 'utf8');
    createdFiles.push(relPath);
  };

  // 1. Core Docs, Interactive UI Preview & Antigravity IDE Brief
  await writeProjFile(
    '.gitignore',
    `bin/\nobj/\nrelease/\nnode_modules/\n.gradle/\nbuild/\n*.user\n`
  );

  await writeProjFile(
    'README.md',
    `# ${cleanName}\n\n` +
      `Khởi tạo tự động bởi **MRT SOFT HUB — Xưởng Phần Mềm 3D**.\n\n` +
      `- **Nền tảng**: ${platList.join(', ')}\n` +
      `- **Bảo hành SLA**: ${warrantyMonths} tháng\n` +
      `- **Thư mục**: \`${projectDir}\`\n\n` +
      `## Yêu cầu ban đầu\n${description || cleanName}\n`
  );

  await writeProjFile(
    'docs/SRS.md',
    `# Đặc tả Yêu cầu Phần mềm (SRS) — ${cleanName}\n\n` +
      `## 1. Mục tiêu\n${description || cleanName}\n\n` +
      `## 2. Nền tảng mục tiêu\n${platList.map((p) => `- ${p.toUpperCase()}`).join('\n')}\n\n` +
      `## 3. Tính năng cốt lõi\n${bullets.map((b, i) => `${i + 1}. ${b}`).join('\n')}\n\n` +
      `## 4. Chính sách bảo hành\n- Thời hạn: ${warrantyMonths} tháng (SLA 99.98%)\n`
  );

  await writeProjFile(
    'docs/ARCHITECTURE.md',
    `# Kiến trúc Hệ thống — ${cleanName}\n\n` +
      `- **Windows**: C# .NET 10 WinForms Desktop (\`windows/${safeId}.csproj\`)\n` +
      `- **Web**: HTML5 / CSS3 / ES Module (\`web/\`)\n` +
      `- **Android**: Kotlin (\`android/\`)\n` +
      `- **Live UI Preview**: \`ui-preview/index.html\`\n` +
      `- **Đóng gói phát hành**: \`release/\`\n`
  );

  await writeProjFile('docs/PROGRAMMING_PLAN.md', buildProgrammingPlanMarkdown(cleanName, resolvedBlueprint, platList));
  await writeProjFile('docs/HANDOFF_TIMELINE.md', buildHandoffTimelineMarkdown(cleanName, handoffs));

  const uiPreviewHtml = generateUiPreviewHtml(spec, resolvedBlueprint);
  await writeProjFile('ui-preview/index.html', uiPreviewHtml);
  logs.push(`[UI-PREVIEW] Đã dựng giao diện tương tác trực tiếp (v${resolvedBlueprint.revisionNumber || 1}) tại ui-preview/index.html`);

  const directionPromptList = (resolvedBlueprint.programmingDirection || []).map((d, i) => `${i + 1}. ${d}`).join('\n');
  await writeProjFile(
    'ANTIGRAVITY_BRIEF.md',
    `# Antigravity Development Brief — ${cleanName}\n\n` +
      `Mở thư mục \`${projectDir}\` trong **Antigravity IDE** và dùng prompt sau để tiếp tục code sâu hơn:\n\n` +
      `> Hãy đọc \`docs/PROGRAMMING_PLAN.md\`, \`docs/SRS.md\` và mã nguồn hiện có trong thư mục này (${platList.join(', ')}). ` +
      `Giao diện đã được chốt ở phiên bản v${resolvedBlueprint.revisionNumber || 1} (tham chiếu \`ui-preview/index.html\`). ` +
      `Hãy tiếp tục hoàn thiện nghiệp vụ, lưu trữ dữ liệu cục bộ và kiểm thử tự động.\n\n` +
      `## Hướng lập trình đã phân tích\n${directionPromptList}\n` +
      directivesSection(resolvedBlueprint)
  );

  // 2. Real Windows C# .NET 10 WinForms App (Full Domain Implementation + Single-File Publish)
  if (platList.includes('windows')) {
    const csproj = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net10.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <UseWindowsForms>true</UseWindowsForms>
    <ImplicitUsings>enable</ImplicitUsings>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>
    <AssemblyName>${safeId}</AssemblyName>
    <PublishSingleFile>true</PublishSingleFile>
    <SelfContained>false</SelfContained>
    <IncludeNativeLibrariesForSelfExtract>true</IncludeNativeLibrariesForSelfExtract>
    <DebugType>none</DebugType>
    <DebugSymbols>false</DebugSymbols>
  </PropertyGroup>
</Project>
`;

    const programCs = `namespace ${safeId};

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}
`;

    const mainFormCs = generateWindowsWinFormsCode(spec);

    await writeProjFile(`windows/${safeId}.csproj`, csproj);
    await writeProjFile('windows/Program.cs', programCs);
    await writeProjFile('windows/MainForm.cs', mainFormCs);
    logs.push(`[WIN] Tạo ứng dụng C# .NET 10 WinForms đầy đủ nghiệp vụ (${spec.domainLabel}) tại windows/${safeId}.csproj`);
  }

  // 3. Real Domain-Aware Web Application
  if (platList.includes('web')) {
    const webFiles = generateWebAppFiles(spec);
    await writeProjFile(
      'web/package.json',
      JSON.stringify({ name: `${slug}-web`, version: '1.0.0', private: true, type: 'module' }, null, 2)
    );
    await writeProjFile('web/index.html', webFiles.indexHtml);
    await writeProjFile('web/styles.css', webFiles.stylesCss);
    await writeProjFile('web/app.js', webFiles.appJs);
    logs.push(`[WEB] Tạo ứng dụng Web (${spec.domainLabel}) tại web/index.html`);
  }

  // 4. Real Domain-Aware Android Kotlin Application
  if (platList.includes('android')) {
    const tools = await getToolchainStatus(baseDir);
    const androidFiles = generateAndroidKotlinProject(spec);

    await writeProjFile(
      'android/settings.gradle.kts',
      `pluginManagement {
  repositories {
    google()
    mavenCentral()
    gradlePluginPortal()
  }
}
dependencyResolutionManagement {
  repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
  repositories {
    google()
    mavenCentral()
  }
}

rootProject.name = "${safeId}"
include(":app")
`
    );
    await writeProjFile(
      'android/gradle.properties',
      `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nkotlin.code.style=official\n`
    );
    await writeProjFile(
      'android/build.gradle.kts',
      `plugins {\n  id("com.android.application") version "8.7.2" apply false\n  id("org.jetbrains.kotlin.android") version "2.0.21" apply false\n}\n`
    );
    await writeProjFile(
      'android/app/build.gradle.kts',
      `plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
}

android {
  namespace = "com.mrtsofthub.${pkgSlug}"
  compileSdk = 35
  defaultConfig {
    applicationId = "com.mrtsofthub.${pkgSlug}"
    minSdk = 26
    targetSdk = 35
    versionCode = 1
    versionName = "1.0.0"
  }
  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
  kotlinOptions {
    jvmTarget = "17"
  }
}
`
    );
    await writeProjFile('android/app/src/main/res/values/strings.xml', androidFiles.stringsXml);
    // An app icon created in Studio (Gemini image) is packaged into the real Android build.
    let manifestXml = androidFiles.manifestXml;
    const iconRel = resolvedBlueprint.uiSpec?.appIcon;
    if (iconRel && /^assets\/icon-[a-z0-9]+\.(png|jpg|webp)$/.test(iconRel)) {
      const iconSrc = path.join(projectDir, 'ui-preview', iconRel);
      if (await pathExists(iconSrc)) {
        const drawableDir = path.join(projectDir, 'android/app/src/main/res/drawable');
        await fs.mkdir(drawableDir, { recursive: true });
        for (const e of ['png', 'jpg', 'webp']) await fs.rm(path.join(drawableDir, `ic_launcher.${e}`), { force: true });
        const ext = iconRel.split('.').pop();
        await fs.copyFile(iconSrc, path.join(drawableDir, `ic_launcher.${ext}`));
        createdFiles.push(`android/app/src/main/res/drawable/ic_launcher.${ext}`);
        manifestXml = manifestXml.replace('<application ', '<application android:icon="@drawable/ic_launcher" ');
        logs.push('[ANDROID] Đã đóng gói icon ứng dụng từ ảnh Gemini.');
      }
    }
    await writeProjFile('android/app/src/main/AndroidManifest.xml', manifestXml);
    await writeProjFile(`android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`, androidFiles.mainActivityKt);
    if (tools.androidSdk.ok) {
      const sdkEsc = tools.androidSdk.path.replace(/\\/g, '\\\\');
      await writeProjFile('android/local.properties', `sdk.dir=${sdkEsc}\n`);
    }
    logs.push(`[ANDROID] Tạo ứng dụng Kotlin Android đầy đủ (${spec.domainLabel}) tại android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`);
  }

  // 5. Optional iOS SwiftUI Starter
  if (platList.includes('ios')) {
    await writeProjFile(
      'ios/App.swift',
      `import SwiftUI

@main
struct ${safeId}App: App {
  var body: some Scene {
    WindowGroup {
      Text("${escapeCSharp(cleanName)} — MRT SOFT HUB")
    }
  }
}
`
    );
    logs.push('[IOS] Tạo mã nguồn SwiftUI tại ios/App.swift');
  }

  const meta = {
    name: canonicalName,
    slug,
    safeId,
    domain: spec.domain,
    domainLabel: spec.domainLabel,
    platforms: platList,
    description: description || cleanName,
    warrantyMonths: Number(warrantyMonths) || 24,
    createdAt: existingMeta?.createdAt || new Date().toISOString(),
    lastBuildAt: existingMeta?.lastBuildAt || null,
    outputs: existingMeta?.outputs || [],
    githubUrl: existingMeta?.githubUrl || null,
    previewUrl: `/preview/${slug}/`,
    blueprint: resolvedBlueprint,
    workflow: {
      status: 'scaffolded',
      revision: resolvedBlueprint.revisionNumber || 1,
      handoffs: Array.isArray(handoffs) && handoffs.length > 0 ? handoffs : existingMeta?.workflow?.handoffs || [],
      approvedAt: existingMeta?.workflow?.approvedAt || null,
      codeRoomDeliveredAt: existingMeta?.workflow?.codeRoomDeliveredAt || null,
    },
  };
  await writeProjFile('project.meta.json', JSON.stringify(meta, null, 2));

  // Initialize local Git repository if not present
  const hasGit = await pathExists(path.join(projectDir, '.git'));
  if (!hasGit) {
    const initRes = await runTool('git', ['init', '-b', 'main'], projectDir);
    if (initRes.ok) {
      await runTool('git', ['add', '-A'], projectDir);
      await runTool('git', ['commit', '-m', `feat: khởi tạo ${cleanName} từ MRT SOFT HUB`], projectDir);
      logs.push('[GIT] Đã khởi tạo Git repo & tạo commit đầu tiên');
    }
  }

  return {
    ok: true,
    slug,
    projectDir,
    filesCreated: createdFiles,
    previewUrl: `/preview/${slug}/`,
    blueprint: resolvedBlueprint,
    meta,
    logs,
  };
}

export async function buildProject({ slug, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}" trong ${projectDir}`);
  }

  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const releaseDir = path.join(projectDir, 'release');
  await fs.mkdir(releaseDir, { recursive: true });

  const outputs = [];
  const logs = [];
  let overallOk = true;

  // 1. Real Windows .NET Build -> true single-file .exe on disk
  if (meta.platforms.includes('windows')) {
    const winDir = path.join(projectDir, 'windows');
    const csprojName = `${meta.safeId}.csproj`;
    const outWinDir = path.join(releaseDir, 'windows');
    await fs.rm(outWinDir, { recursive: true, force: true });
    await fs.mkdir(outWinDir, { recursive: true });
    logs.push(`[WIN] Đang biên dịch Single-File dotnet publish ${csprojName} -c Release -r win-x64 ...`);

    const pubRes = await runTool(
      'dotnet',
      [
        'publish',
        csprojName,
        '-c',
        'Release',
        '-r',
        'win-x64',
        '--self-contained',
        'false',
        '-p:PublishSingleFile=true',
        '-p:IncludeNativeLibrariesForSelfExtract=true',
        '-p:DebugType=none',
        '-p:DebugSymbols=false',
        '-o',
        outWinDir,
        '--nologo',
      ],
      winDir,
      180000
    );

    if (pubRes.ok) {
      const exePath = path.join(outWinDir, `${meta.safeId}.exe`);
      if (await pathExists(exePath)) {
        const stat = await fs.stat(exePath);
        outputs.push({
          platform: 'windows',
          file: `release/windows/${meta.safeId}.exe`,
          fullPath: exePath,
          sizeBytes: stat.size,
          status: 'BUILT',
        });
        logs.push(`[WIN] THÀNH CÔNG: ${exePath} (${Math.round(stat.size / 1024)} KB)`);
      } else {
        overallOk = false;
        logs.push('[WIN] Lỗi: Không thấy file .exe đầu ra sau khi publish.');
      }
    } else {
      overallOk = false;
      logs.push(`[WIN] Lỗi biên dịch: ${pubRes.stderr || pubRes.stdout}`);
    }
  }

  // 2. Real Web App Validation & Release Bundle
  if (meta.platforms.includes('web')) {
    const webSrc = path.join(projectDir, 'web');
    const outWeb = path.join(releaseDir, 'web');
    const checkRes = await runTool('node', ['--check', 'app.js'], webSrc);
    if (checkRes.ok) {
      await fs.cp(webSrc, outWeb, { recursive: true });
      outputs.push({
        platform: 'web',
        file: 'release/web/index.html',
        fullPath: path.join(outWeb, 'index.html'),
        sizeBytes: 0,
        status: 'BUILT',
      });
      logs.push(`[WEB] THÀNH CÔNG: Đã kiểm tra & đóng gói web tại ${outWeb}`);
    } else {
      overallOk = false;
      logs.push(`[WEB] Lỗi cú pháp JS: ${checkRes.stderr}`);
    }
  }

  // 3. Android Kotlin APK Build (via Gradle wrapper or cached Gradle + Android SDK)
  if (meta.platforms.includes('android')) {
    const androidDir = path.join(projectDir, 'android');
    const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
    if (await pathExists(manifestPath)) {
      const wrapperName = process.platform === 'win32' ? 'gradlew.bat' : 'gradlew';
      const wrapperPath = path.join(androidDir, wrapperName);
      const hasWrapper = await pathExists(wrapperPath);
      const gradleCmd = hasWrapper ? wrapperPath : await findGradleExecutable();
      const tools = await getToolchainStatus(baseDir);

      if (gradleCmd && tools.androidSdk.ok) {
        const sdkEsc = tools.androidSdk.path.replace(/\\/g, '\\\\');
        const localPropsPath = path.join(androidDir, 'local.properties');
        if (!(await pathExists(localPropsPath))) {
          await fs.writeFile(localPropsPath, `sdk.dir=${sdkEsc}\n`, 'utf8');
        }

        logs.push(`[ANDROID] Đang biên dịch APK bằng Gradle (${path.basename(gradleCmd)})...`);
        const gradleRes = await runTool(gradleCmd, ['assembleDebug', '--no-daemon'], androidDir, 240000);
        const builtApk = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');

        if (gradleRes.ok && (await pathExists(builtApk))) {
          const outAndroidDir = path.join(releaseDir, 'android');
          await fs.mkdir(outAndroidDir, { recursive: true });
          const destApkName = `${meta.safeId}-debug.apk`;
          const destApkPath = path.join(outAndroidDir, destApkName);
          await fs.copyFile(builtApk, destApkPath);
          const stat = await fs.stat(destApkPath);
          outputs.push({
            platform: 'android',
            file: `release/android/${destApkName}`,
            fullPath: destApkPath,
            sizeBytes: stat.size,
            status: 'BUILT',
          });
          logs.push(`[ANDROID] THÀNH CÔNG: ${destApkPath} (${Math.round(stat.size / 1024)} KB)`);
        } else {
          overallOk = false;
          logs.push(`[ANDROID] Lỗi biên dịch Gradle: ${gradleRes.stderr || gradleRes.stdout}`);
        }
      } else {
        outputs.push({
          platform: 'android',
          file: 'android/app/src/main/AndroidManifest.xml',
          fullPath: androidDir,
          sizeBytes: 0,
          status: 'SOURCE_READY',
        });
        logs.push(
          `[ANDROID] Chưa tìm thấy Gradle/SDK hoàn chỉnh; mã nguồn Kotlin sẵn sàng mở bằng Android Studio tại ${androidDir}`
        );
      }
    }
  }

  const enrichedOutputs = outputs.map((o) => {
    if (o.platform === 'web' && o.status === 'BUILT') {
      return { ...o, testUrl: `/preview/${cleanSlug}/` };
    }
    if (o.status === 'BUILT') {
      return {
        ...o,
        testUrl: `/api/factory/download?slug=${encodeURIComponent(cleanSlug)}&file=${encodeURIComponent(o.file)}`,
      };
    }
    return o;
  });

  meta.lastBuildAt = new Date().toISOString();
  meta.outputs = enrichedOutputs;
  meta.previewUrl = `/preview/${cleanSlug}/`;
  meta.workflow = {
    ...(meta.workflow || {}),
    status: overallOk ? 'awaiting_review' : 'build_error',
    lastBuildAt: meta.lastBuildAt,
  };
  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');

  await fs.writeFile(
    path.join(projectDir, 'docs', 'BUILD_REPORT.md'),
    `# Báo cáo Build — ${meta.name}\n\n` +
      `- **Thời gian**: ${meta.lastBuildAt}\n` +
      `- **Kết quả**: ${overallOk ? 'THÀNH CÔNG' : 'CÓ LỖI'}\n\n` +
      `## Sản phẩm đầu ra\n` +
      enrichedOutputs
        .map((o) => `- **${o.platform.toUpperCase()}**: \`${o.file}\` (${o.status})${o.testUrl ? ` — Test: \`${o.testUrl}\`` : ''}`)
        .join('\n') +
      `\n\n## Logs\n\`\`\`\n${logs.join('\n')}\n\`\`\`\n`,
    'utf8'
  );

  return {
    ok: overallOk,
    slug: cleanSlug,
    projectDir,
    releaseDir,
    previewUrl: `/preview/${cleanSlug}/`,
    blueprint: meta.blueprint || null,
    outputs: enrichedOutputs,
    logs,
    meta,
  };
}

export async function pushProjectToGithub({
  slug,
  baseDir = DEFAULT_PROJECTS_DIR,
  visibility = 'private',
  repoName = null,
}) {
  assertGithubAllowed();
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}"`);
  }

  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const logs = [];
  const safeRepo = toSlug(repoName || cleanSlug);
  const visFlag = visibility === 'public' ? '--public' : '--private';

  // Ensure git initialized & clean commit
  if (!(await pathExists(path.join(projectDir, '.git')))) {
    await runTool('git', ['init', '-b', 'main'], projectDir);
  }
  await runTool('git', ['add', '-A'], projectDir);
  const statusRes = await runTool('git', ['status', '--porcelain'], projectDir);
  if (statusRes.stdout) {
    await runTool('git', ['commit', '-m', `chore: cập nhật build ${meta.name}`], projectDir);
  }

  const remoteRes = await runTool('git', ['remote', 'get-url', 'origin'], projectDir);
  let githubUrl = meta.githubUrl;

  if (!remoteRes.ok) {
    logs.push(`[GITHUB] Đang tạo repo "${safeRepo}" (${visibility}) và đẩy code...`);
    const createRes = await runTool(
      'gh',
      ['repo', 'create', safeRepo, visFlag, '--source=.', '--remote=origin', '--push'],
      projectDir,
      120000
    );
    if (!createRes.ok) {
      throw new Error(`Không thể đẩy lên GitHub: ${createRes.stderr || createRes.stdout}`);
    }
    logs.push(createRes.stdout || '[GITHUB] Đã tạo repo và push thành công!');
  } else {
    logs.push('[GITHUB] Đang push lên origin main...');
    const pushRes = await runTool('git', ['push', '-u', 'origin', 'main'], projectDir, 120000);
    if (!pushRes.ok) {
      throw new Error(`Git push lỗi: ${pushRes.stderr || pushRes.stdout}`);
    }
    logs.push('[GITHUB] Push cập nhật thành công!');
  }

  const viewRes = await runTool('gh', ['repo', 'view', '--json', 'url', '-q', '.url'], projectDir);
  if (viewRes.ok && viewRes.stdout) {
    githubUrl = viewRes.stdout.trim();
  }

  meta.githubUrl = githubUrl;
  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');

  return { ok: true, slug: cleanSlug, githubUrl, logs, meta };
}

export async function openProjectFolder({ slug, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir } = resolveProjectDir(slug, baseDir);
  if (!(await pathExists(projectDir))) {
    throw new Error('Thư mục dự án chưa tồn tại.');
  }
  if (process.platform === 'win32') {
    const child = spawn('explorer.exe', [projectDir], { detached: true, stdio: 'ignore' });
    child.unref();
  }
  return { ok: true, projectDir };
}

export async function resolveReleaseFilePath({ slug, relFile, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir } = resolveProjectDir(slug, baseDir);
  const releaseRoot = path.resolve(projectDir, 'release');
  const cleanRel = String(relFile || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const candidate = path.resolve(projectDir, cleanRel);
  if (!candidate.startsWith(releaseRoot + path.sep) && candidate !== releaseRoot) {
    throw new Error('Đường dẫn file phát hành không hợp lệ.');
  }
  if (!(await pathExists(candidate))) {
    throw new Error(`Không tìm thấy file phát hành: ${cleanRel}`);
  }
  const stat = await fs.stat(candidate);
  if (!stat.isFile()) {
    throw new Error('Mục được chọn không phải là tệp tin.');
  }
  return {
    fullPath: candidate,
    fileName: path.basename(candidate),
    sizeBytes: stat.size,
  };
}

export async function launchProjectTest({ slug, platform, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}".`);
  }
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const outputs = meta.outputs || [];
  const targetOut =
    (platform ? outputs.find((o) => o.platform === platform) : null) ||
    outputs.find((o) => o.status === 'BUILT') ||
    outputs[0];

  if (!targetOut) {
    throw new Error('Dự án chưa có sản phẩm build để chạy thử. Hãy bấm Build Thật trước.');
  }

  const resolvedPath = path.resolve(projectDir, targetOut.file);
  if (!resolvedPath.startsWith(projectDir + path.sep)) {
    throw new Error('Đường dẫn file test không hợp lệ.');
  }

  if (targetOut.platform === 'web') {
    if (!(await pathExists(resolvedPath))) {
      throw new Error('Chưa thấy bản build Web tại release/web/index.html.');
    }
    return {
      ok: true,
      action: 'open_url',
      platform: 'web',
      testUrl: `/preview/${cleanSlug}/`,
      fullPath: resolvedPath,
      message: `Mở đường dẫn Web preview: /preview/${cleanSlug}/`,
    };
  }

  if (targetOut.platform === 'windows') {
    if (!(await pathExists(resolvedPath))) {
      throw new Error(`Không tìm thấy file .exe tại ${resolvedPath}`);
    }
    const child = spawn(resolvedPath, [], {
      cwd: path.dirname(resolvedPath),
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    return {
      ok: true,
      action: 'launched_exe',
      platform: 'windows',
      fullPath: resolvedPath,
      message: `Đã khởi chạy trực tiếp ${path.basename(resolvedPath)} để test.`,
    };
  }

  if (targetOut.platform === 'android') {
    if (targetOut.status === 'BUILT' && (await pathExists(resolvedPath))) {
      if (await pathExists(DEFAULT_APK_START_EXE)) {
        const child = spawn(DEFAULT_APK_START_EXE, [resolvedPath], {
          cwd: path.dirname(DEFAULT_APK_START_EXE),
          detached: true,
          stdio: 'ignore',
        });
        child.unref();
        return {
          ok: true,
          action: 'launched_apkstart',
          platform: 'android',
          fullPath: resolvedPath,
          launcher: DEFAULT_APK_START_EXE,
          message: `Đã mở ApkStart để chạy test ${path.basename(resolvedPath)}!`,
        };
      }

      const adbDevices = await runTool('adb', ['devices'], projectDir, 8000);
      const hasOnlineDevice =
        adbDevices.ok &&
        adbDevices.stdout
          .split(/\r?\n/)
          .some((line) => /\tdevice$/i.test(line.trim()));

      if (hasOnlineDevice) {
        const instRes = await runTool('adb', ['install', '-r', resolvedPath], projectDir, 45000);
        if (instRes.ok) {
          return {
            ok: true,
            action: 'installed_adb',
            platform: 'android',
            fullPath: resolvedPath,
            message: `Đã cài trực tiếp ${path.basename(resolvedPath)} lên thiết bị Android qua ADB!`,
          };
        }
      }

      if (process.platform === 'win32') {
        const child = spawn('explorer.exe', [`/select,${resolvedPath}`], {
          detached: true,
          stdio: 'ignore',
        });
        child.unref();
      }
      return {
        ok: true,
        action: 'revealed_apk',
        platform: 'android',
        fullPath: resolvedPath,
        message: `Chưa thấy thiết bị ADB kết nối — đã mở Explorer chọn sẵn file ${path.basename(resolvedPath)} để cài/test.`,
      };
    }
  }

  if (process.platform === 'win32') {
    const child = spawn('explorer.exe', [projectDir], { detached: true, stdio: 'ignore' });
    child.unref();
  }
  return {
    ok: true,
    action: 'opened_folder',
    platform: targetOut.platform,
    fullPath: projectDir,
    message: `Đã mở thư mục dự án tại ${projectDir}`,
  };
}

export async function listProjects(baseDir = DEFAULT_PROJECTS_DIR) {
  const root = path.resolve(baseDir);
  if (!(await pathExists(root))) return [];
  const entries = await fs.readdir(root, { withFileTypes: true });
  const list = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const metaPath = path.join(root, ent.name, 'project.meta.json');
    if (await pathExists(metaPath)) {
      try {
        const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
        const outputs = (meta.outputs || []).map((o) => {
          if (o.status === 'BUILT' && !o.testUrl) {
            if (o.platform === 'web') {
              return { ...o, testUrl: `/preview/${meta.slug || ent.name}/` };
            }
            return {
              ...o,
              testUrl: `/api/factory/download?slug=${encodeURIComponent(meta.slug || ent.name)}&file=${encodeURIComponent(o.file)}`,
            };
          }
          return o;
        });
        list.push({ ...meta, outputs, projectDir: path.join(root, ent.name) });
      } catch {
        // Skip malformed metadata
      }
    }
  }
  // Gộp các mục trùng của cùng 1 dự án (tên chuẩn + cùng bộ nền tảng): các
  // bản lưu cũ có thể khác slug vì tên từng chứa hậu tố nền tảng
  // ("... (Android + Windows)" ra slug khác với tên trần). Giữ mục mới nhất;
  // nếu cùng thời gian thì ưu tiên mục có slug chuẩn.
  const byKey = new Map();
  for (const p of list) {
    const key =
      `${canonicalProjectName(p.name || '').toLowerCase()}::${[...(p.platforms || [])]
        .map((x) => String(x).toLowerCase())
        .sort()
        .join(',')}`;
    const prev = byKey.get(key);
    if (!prev) {
      byKey.set(key, p);
      continue;
    }
    const prevTime = prev.createdAt || '';
    const curTime = p.createdAt || '';
    const prevCanon = prev.slug === toSlug(canonicalProjectName(prev.name || ''));
    const curCanon = p.slug === toSlug(canonicalProjectName(p.name || ''));
    if (curTime > prevTime || (curTime === prevTime && curCanon && !prevCanon)) {
      byKey.set(key, p);
    }
  }
  return [...byKey.values()].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/**
 * Trigger GitHub Actions cloud-build.yml via local authenticated `gh` CLI
 * as a zero-config fallback when the browser lacks a GitHub PAT.
 */
export async function dispatchCloudBuildViaGh({
  repo = 'nguyenthanhmrt/mrt-soft-hub',
  branch = 'main',
  appName = 'MRT Cloud App',
  slug = '',
  platforms = 'android,windows,web',
  description = '',
  warrantyMonths = 24,
  buildId = '',
} = {}) {
  assertGithubAllowed();
  const cleanRepo = String(repo || '')
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const cleanBranch = String(branch || 'main').trim() || 'main';
  const cleanAppName = String(appName || 'MRT Cloud App').trim().slice(0, 80) || 'MRT Cloud App';
  const cleanSlug = (String(slug || '').trim().toLowerCase() || toSlug(cleanAppName)).slice(0, 36);
  const cleanBuildId = String(buildId || Date.now().toString(36)).trim().toLowerCase();

  const badArgError = (msg) => {
    const err = new Error(msg);
    err.statusCode = 400;
    return err;
  };

  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(cleanRepo)) {
    throw badArgError(`Repo GitHub không hợp lệ: "${repo}" (dạng chuẩn: owner/repo).`);
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(cleanBranch)) {
    throw badArgError(`Nhánh Git không hợp lệ: "${branch}".`);
  }
  if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
    throw badArgError(`Slug dự án không hợp lệ: "${cleanSlug}".`);
  }
  if (!/^[a-z0-9_-]+$/.test(cleanBuildId)) {
    throw badArgError(`Mã build_id không hợp lệ: "${buildId}".`);
  }

  const rawPlats = Array.isArray(platforms)
    ? platforms
    : String(platforms || 'android,windows,web').split(',');
  const platStr =
    rawPlats
      .map((p) => String(p).trim().toLowerCase())
      .filter((p) => ['android', 'windows', 'web'].includes(p))
      .join(',') || 'android,windows,web';

  const desc = String(description || cleanAppName).slice(0, 500);
  const warranty = String(Number(warrantyMonths) || 24);

  const res = await runTool(
    'gh',
    [
      'workflow',
      'run',
      'cloud-build.yml',
      '-R',
      cleanRepo,
      '--ref',
      cleanBranch,
      '-f',
      `app_name=${cleanAppName}`,
      '-f',
      `slug=${cleanSlug}`,
      '-f',
      `platforms=${platStr}`,
      '-f',
      `description=${desc}`,
      '-f',
      `warranty_months=${warranty}`,
      '-f',
      `build_id=${cleanBuildId}`,
    ],
    process.cwd(),
    30000
  );

  if (!res.ok) {
    throw new Error(res.stderr || res.stdout || 'Không thể chạy gh workflow run trên PC Local.');
  }

  return {
    ok: true,
    via: 'local-gh',
    repo: cleanRepo,
    branch: cleanBranch,
    slug: cleanSlug,
    buildId: cleanBuildId,
  };
}

async function collectProjectCodeFiles(projectDir, meta = {}) {
  const pkgSlug = String(meta.slug || path.basename(projectDir)).replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp';
  const candidates = [
    { rel: 'ui-preview/index.html', platform: 'ui', language: 'html' },
    { rel: `android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`, platform: 'android', language: 'kotlin' },
    { rel: 'windows/MainForm.cs', platform: 'windows', language: 'csharp' },
    { rel: 'windows/Program.cs', platform: 'windows', language: 'csharp' },
    { rel: 'web/index.html', platform: 'web', language: 'html' },
    { rel: 'web/app.js', platform: 'web', language: 'javascript' },
    { rel: 'docs/PROGRAMMING_PLAN.md', platform: 'docs', language: 'markdown' },
    { rel: 'docs/LEADER_HANDOFF.md', platform: 'docs', language: 'markdown' },
    { rel: 'ANTIGRAVITY_BRIEF.md', platform: 'docs', language: 'markdown' },
  ];

  const files = [];
  for (const item of candidates) {
    const full = path.join(projectDir, item.rel);
    if (!(await pathExists(full))) continue;
    try {
      const raw = await fs.readFile(full, 'utf8');
      const capped = raw.length > 16000 ? raw.slice(0, 16000) + '\n// ... (truncated for preview)' : raw;
      const lines = raw.split(/\r?\n/);
      const excerpt = lines.slice(0, 24).join('\n');
      files.push({
        path: item.rel,
        platform: item.platform,
        language: item.language,
        lineCount: lines.length,
        excerpt,
        content: capped,
      });
    } catch {
      // Ignore unreadable file
    }
  }
  return files;
}

export async function getProjectCodeBundle({ slug, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}" trong ${projectDir}`);
  }
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));

  // Ensure legacy projects also have a live UI preview on demand
  const previewPath = path.join(projectDir, 'ui-preview', 'index.html');
  if (!(await pathExists(previewPath))) {
    const bp =
      meta.blueprint ||
      (await analyzeRequirementPlan({
        name: meta.name,
        description: meta.description || meta.name,
        platforms: meta.platforms || ['android', 'windows'],
        warrantyMonths: meta.warrantyMonths || 24,
      }));
    const spec = buildAppSpec({
      name: meta.name,
      slug: cleanSlug,
      safeId: meta.safeId || toSafeIdentifier(cleanSlug),
      pkgSlug: cleanSlug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp',
      description: meta.description || meta.name,
      platforms: meta.platforms || ['android', 'windows'],
      warrantyMonths: meta.warrantyMonths || 24,
      blueprint: bp,
    });
    await fs.mkdir(path.join(projectDir, 'ui-preview'), { recursive: true });
    await fs.writeFile(previewPath, generateUiPreviewHtml(spec, bp), 'utf8');
    meta.blueprint = bp;
    meta.previewUrl = `/preview/${cleanSlug}/`;
    await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');
  }

  const files = await collectProjectCodeFiles(projectDir, meta);
  return {
    ok: true,
    slug: cleanSlug,
    projectDir,
    previewUrl: `/preview/${cleanSlug}/`,
    blueprint: meta.blueprint || null,
    meta,
    files,
  };
}

export async function reviseProject({
  slug,
  feedback = '',
  geminiApiKey = '',
  handoffs = [],
  baseDir = DEFAULT_PROJECTS_DIR,
}) {
  const cleanFeedback = String(feedback || '').trim();
  if (!cleanFeedback) {
    throw new Error('Vui lòng nhập nội dung góp ý để AI Agent chỉnh sửa.');
  }

  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}" trong ${projectDir}`);
  }
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const prevBp = meta.blueprint || null;

  let nextBlueprint;
  if (cleanFeedback === SYNC_DESIGN_TOKEN && prevBp) {
    // Push the latest live design edits + agent directives into the real source code and rebuild.
    const rev = (Number(prevBp.revisionNumber) || 1) + 1;
    const summary = 'Đồng bộ thiết kế mới nhất & chỉ thị của các AI Agent vào mã nguồn';
    nextBlueprint = {
      ...prevBp,
      revisionNumber: rev,
      revision: rev,
      revisionSummary: summary,
      revisedByAgents: ['AGENT-UX-03 Quốc Anh (UX/UI)', 'AGENT-AND-10 Phúc Thịnh (Android)', 'AGENT-WIN-11 Bảo Long (Windows)'],
      revisionHistory: [
        ...(prevBp.revisionHistory || []),
        { revision: rev, at: new Date().toISOString(), note: summary, summary, agents: ['Quốc Anh', 'Phúc Thịnh', 'Bảo Long'] },
      ],
    };
  } else {
    nextBlueprint = await analyzeRequirementPlan({
      name: meta.name,
      description: meta.description || meta.name,
      platforms: meta.platforms || ['android', 'windows'],
      warrantyMonths: meta.warrantyMonths || 24,
      revisionNote: cleanFeedback,
      previousBlueprint: prevBp,
      geminiApiKey,
    });
    // Never lose what the user told individual agents.
    nextBlueprint.agentDirectives = prevBp?.agentDirectives || [];
    const directiveLines = (prevBp?.agentDirectives || []).map((d) => `[Chỉ thị ${d.agent} • ${d.role}] ${d.prompt}`);
    nextBlueprint.programmingDirection = [...(nextBlueprint.programmingDirection || []), ...directiveLines].slice(-20);
    nextBlueprint.requirementTrace = [
      ...(nextBlueprint.requirementTrace || []),
      ...(prevBp?.requirementTrace || []).filter((r) => String(r.id).startsWith('ba-')),
    ];
  }

  const revEntry =
    `\n## Phiên bản v${nextBlueprint.revisionNumber} — ${new Date().toISOString()}\n` +
    `- **Yêu cầu chỉnh sửa**: ${cleanFeedback}\n` +
    `- **AI Agent thực hiện**: ${(nextBlueprint.revisedByAgents || []).join(', ')}\n` +
    `- **Thay đổi áp dụng**: ${nextBlueprint.revisionSummary}\n`;
  await fs.mkdir(path.join(projectDir, 'docs'), { recursive: true });
  await fs.appendFile(path.join(projectDir, 'docs', 'REVISION_LOG.md'), revEntry, 'utf8');

  const mergedHandoffs =
    Array.isArray(handoffs) && handoffs.length > 0 ? handoffs : meta.workflow?.handoffs || [];

  const scaf = await scaffoldProject({
    name: meta.name,
    platforms: meta.platforms || ['android', 'windows'],
    description: meta.description || meta.name,
    warrantyMonths: meta.warrantyMonths || 24,
    slugOverride: cleanSlug,
    geminiApiKey,
    blueprint: nextBlueprint,
    handoffs: mergedHandoffs,
    baseDir,
  });

  const buildRes = await buildProject({ slug: cleanSlug, baseDir });
  const files = await collectProjectCodeFiles(projectDir, buildRes.meta);

  return {
    ok: buildRes.ok,
    slug: cleanSlug,
    projectDir,
    blueprint: nextBlueprint,
    buildResult: buildRes,
    previewUrl: `/preview/${cleanSlug}/?rev=${nextBlueprint.revisionNumber}&t=${Date.now()}`,
    files,
    logs: [
      `[AI-REVISE] Đã áp dụng chỉnh sửa v${nextBlueprint.revisionNumber}: ${nextBlueprint.revisionSummary}`,
      ...(scaf.logs || []),
      ...(buildRes.logs || []),
    ],
    meta: buildRes.meta,
  };
}

export async function consolidateToCodeRoom({
  slug,
  handoffs = [],
  baseDir = DEFAULT_PROJECTS_DIR,
}) {
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) {
    throw new Error(`Không tìm thấy dự án "${cleanSlug}" trong ${projectDir}`);
  }
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const blueprint = meta.blueprint || {};
  const nowIso = new Date().toISOString();
  const rev = Number(blueprint.revisionNumber || meta.workflow?.revision || 1);

  const antigravityPrompt =
    `Hãy đọc docs/LEADER_HANDOFF.md, docs/PROGRAMMING_PLAN.md và mã nguồn trong "${projectDir}". ` +
    `Dự án "${meta.name}" (v${rev}) đã được nghiệm thu giao diện & đóng gói cho ${(meta.platforms || []).join(', ')}. ` +
    `Tiếp tục phát triển chi tiết nghiệp vụ, kết nối dữ liệu và hoàn thiện test tự động trong Phòng Code.`;

  // Ghi ANTIGRAVITY_BRIEF.md TRƯỚC khi thu thập danh sách tệp: bản brief
  // do scaffold ghi (12 dòng) khác bản brief do bước tổng hợp ghi (8 dòng),
  // nên nếu thu thập trước rồi mới ghi đè, số dòng brief liệt kê trong
  // LEADER_HANDOFF.md sẽ đổi 12 → 8 giữa lần tổng hợp thứ 1 và thứ 2 dù
  // yêu cầu giống hệt nhau. Ghi trước thì danh sách luôn thấy bản 8 dòng.
  await fs.writeFile(
    path.join(projectDir, 'ANTIGRAVITY_BRIEF.md'),
    `# Antigravity Development Brief — ${meta.name} (Đã nghiệm thu v${rev})\n\n` +
      `Leader MRT đã tổng hợp giao diện & mã nguồn vào **Phòng Code** lúc ${nowIso}.\n\n` +
      `## Prompt tiếp tục code trên Antigravity\n\n> ${antigravityPrompt}\n`,
    'utf8'
  );

  const files = await collectProjectCodeFiles(projectDir, meta);

  const bundleTheme = blueprint.uiSpec?.theme || 'dark';
  const bundleAccentColor = blueprint.uiSpec?.accentColor || '#38bdf8';
  const bundleProgrammingDirection = blueprint.programmingDirection || [];

  // Tài liệu bàn giao phải giống hệt nhau (byte-identical) giữa 2 lần tổng
  // hợp cùng một yêu cầu, nên (1) nó không tự liệt kê chính nó: nó được
  // ghi SAU khi thu thập danh sách tệp, nên lần tổng hợp thứ 2 sẽ thấy
  // thêm 1 tệp và tài liệu đổi số dòng dù yêu cầu giống hệt nhau; (2) nó
  // không nhúng mốc thời gian của lần chạy (nowIso): mốc đó vẫn được ghi
  // ở CODE_ROOM_BUNDLE.json (approvedAt), project.meta.json và
  // ANTIGRAVITY_BRIEF.md; và (3) ANTIGRAVITY_BRIEF.md đã được ghi đè
  // TRƯỚC khi thu thập danh sách tệp (xem trên), để số dòng của nó trong
  // danh sách luôn ổn định. Danh sách tệp trả về (Phòng Code / ZIP) vẫn giữ đủ.
  const handoffFiles = files.filter((f) => f.path !== 'docs/LEADER_HANDOFF.md');
  const leaderHandoffMd =
    `# Hồ Sơ Tổng Hợp Leader MRT → Phòng Code\n\n` +
    `- **Dự án**: ${meta.name} (\`${cleanSlug}\`)\n` +
    `- **Phiên bản nghiệm thu**: v${rev}\n` +
    `- **Giao diện đã duyệt**: \`ui-preview/index.html\` (${bundleTheme}, accent ${bundleAccentColor})\n\n` +
    `## Hướng lập trình đã chốt\n` +
    `${(bundleProgrammingDirection || []).map((d, i) => `${i + 1}. ${d}`).join('\n')}\n\n` +
    `## Tệp mã nguồn bàn giao cho Phòng Code\n` +
    `${handoffFiles.map((f) => `- \`${f.path}\` (${f.platform.toUpperCase()}, ${f.lineCount} dòng)`).join('\n')}\n\n` +
    `## Prompt tiếp tục code trên Antigravity\n> ${antigravityPrompt}\n`;
  await fs.mkdir(path.join(projectDir, 'docs'), { recursive: true });
  await fs.writeFile(path.join(projectDir, 'docs', 'LEADER_HANDOFF.md'), leaderHandoffMd, 'utf8');

  // Thu thập lại SAU khi đã ghi handoff mới: danh sách tệp trả về (Phòng
  // Code / ZIP) phải chứa đúng nội dung handoff vừa ghi, không phải bản đã
  // lưu từ phiên trước. Danh sách thu thập trước khi ghi vẫn giữ entry
  // handoff cũ (có dòng timestamp của bundle cũ, liệt kê brief 12 dòng),
  // nên lần chạy đầu tiên trên project đã lưu sẽ đóng gói bản cũ vào ZIP
  // trong khi trên đĩa đã là bản mới — lần chạy sau mới đúng. Thu thập lại
  // thì cả bundle, danh sách trả về và trên đĩa đều khớp nhau. Nội dung
  // tài liệu không đổi vì nó tự loại mình khỏi danh sách liệt kê, và các
  // tệp khác không thay đổi giữa 2 lần thu thập.
  const freshFiles = await collectProjectCodeFiles(projectDir, meta);

  const bundle = {
    projectName: meta.name,
    slug: cleanSlug,
    domain: meta.domain,
    domainLabel: meta.domainLabel,
    revision: rev,
    approvedAt: nowIso,
    previewUrl: `/preview/${cleanSlug}/`,
    theme: bundleTheme,
    accentColor: bundleAccentColor,
    programmingDirection: bundleProgrammingDirection,
    uiScreens: blueprint.uiSpec?.screens || [],
    outputs: meta.outputs || [],
    files: freshFiles.map((f) => ({
      path: f.path,
      platform: f.platform,
      language: f.language,
      lineCount: f.lineCount,
      excerpt: f.excerpt,
    })),
    antigravityPrompt,
  };

  await fs.writeFile(
    path.join(projectDir, 'docs', 'CODE_ROOM_BUNDLE.json'),
    JSON.stringify(bundle, null, 2),
    'utf8'
  );

  if (Array.isArray(handoffs) && handoffs.length > 0) {
    await fs.writeFile(
      path.join(projectDir, 'docs', 'HANDOFF_TIMELINE.md'),
      buildHandoffTimelineMarkdown(meta.name, handoffs),
      'utf8'
    );
  }

  meta.workflow = {
    ...(meta.workflow || {}),
    status: 'code_room_ready',
    revision: rev,
    approvedAt: nowIso,
    codeRoomDeliveredAt: nowIso,
    handoffs: Array.isArray(handoffs) && handoffs.length > 0 ? handoffs : meta.workflow?.handoffs || [],
  };
  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');

  if (await pathExists(path.join(projectDir, '.git'))) {
    await runTool('git', ['add', '-A'], projectDir);
    const st = await runTool('git', ['status', '--porcelain'], projectDir);
    if (st.stdout) {
      await runTool('git', ['commit', '-m', `chore: Leader MRT tổng hợp v${rev} vào Phòng Code`], projectDir);
    }
  }

  return {
    ok: true,
    slug: cleanSlug,
    projectDir,
    bundle,
    antigravityPrompt,
    files: freshFiles,
    meta,
    logs: [
      `[LEADER-MRT] Đã tổng hợp giao diện v${rev} + ${freshFiles.length} tệp mã nguồn vào Phòng Code.`,
      `[CODE-ROOM] Đã lưu docs/LEADER_HANDOFF.md & docs/CODE_ROOM_BUNDLE.json.`,
    ],
  };
}

export async function openProjectInAntigravity({ slug, baseDir = DEFAULT_PROJECTS_DIR }) {
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  if (!(await pathExists(projectDir))) {
    throw new Error(`Thư mục dự án "${cleanSlug}" chưa tồn tại.`);
  }

  let meta = {};
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (await pathExists(metaPath)) {
    try {
      meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
    } catch {
      meta = {};
    }
  }

  const antigravityPrompt =
    `Hãy mở thư mục "${projectDir}", đọc docs/LEADER_HANDOFF.md và docs/PROGRAMMING_PLAN.md, sau đó tiếp tục phát triển mã nguồn cho "${meta.name || cleanSlug}" trên các nền tảng ${(meta.platforms || ['android', 'windows']).join(', ')}.`;

  const exe = await findAntigravityExecutable();
  if (!exe) {
    return {
      ok: true,
      launched: false,
      executable: '',
      projectDir,
      antigravityPrompt,
      message: 'Không tìm thấy CLI/App Antigravity IDE trên máy — hãy mở thư mục dự án thủ công và dán prompt.',
    };
  }

  try {
    const isWinCmd = process.platform === 'win32' && /\.(bat|cmd)$/i.test(exe);
    const spawnCmd = isWinCmd ? 'cmd.exe' : exe;
    const spawnArgs = isWinCmd ? ['/c', exe, projectDir] : [projectDir];
    const child = spawn(spawnCmd, spawnArgs, {
      cwd: projectDir,
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
    });
    child.unref();
    return {
      ok: true,
      launched: true,
      executable: exe,
      projectDir,
      antigravityPrompt,
      message: `Đã mở dự án "${meta.name || cleanSlug}" trong Antigravity IDE (${path.basename(exe)})!`,
    };
  } catch (err) {
    return {
      ok: true,
      launched: false,
      executable: exe,
      projectDir,
      antigravityPrompt,
      message: `Không thể khởi chạy tự động Antigravity (${err.message}) — đã chuẩn bị sẵn prompt để copy.`,
    };
  }
}

// ---------------------------------------------------------------------------
// Per-agent prompts (Xưởng Thật): every AI agent can receive its own customisation prompt.
// The UX/UI agent (Quốc Anh) applies it live to the interactive design preview.
// Other agents record a directive that flows into the programming plan and the Antigravity brief.
// ---------------------------------------------------------------------------
export const AGENT_ROSTER = {
  'AGENT-BA-02': { name: 'Minh Thư', role: 'Business Analyst', station: 1 },
  'AGENT-ARC-04': { name: 'Huy Hoàng', role: 'Solution Architect', station: 3 },
  'AGENT-UX-03': { name: 'Quốc Anh', role: 'UX/UI Designer', station: 2 },
  'AGENT-TL-05': { name: 'Tuấn Kiệt', role: 'Tech Lead', station: 4 },
  'AGENT-AND-10': { name: 'Phúc Thịnh', role: 'Android Lead', station: 9 },
  'AGENT-WIN-11': { name: 'Bảo Long', role: 'Windows Lead', station: 10 },
  'AGENT-BE-12': { name: 'Linh Trần', role: 'Backend / Core', station: 11 },
  'AGENT-QA-13': { name: 'Khang Đỗ', role: 'QA Lead', station: 12 },
};

const DIRECTIVES_MARKER = '\n## Chỉ thị bổ sung từ AI Agent';
const SYNC_DESIGN_TOKEN = '__SYNC_DESIGN__';

function directivesSection(bp) {
  const list = bp?.agentDirectives || [];
  if (!list.length) return '';
  const lines = list
    .map((d, i) => `${i + 1}. **${d.agent}** (${d.role}) — ${d.prompt}${d.changes?.length ? `\n   - ${d.changes.join('\n   - ')}` : ''}`)
    .join('\n');
  return `${DIRECTIVES_MARKER}\nCác chỉ thị dưới đây do người dùng giao riêng cho từng AI Agent; hãy tuân thủ khi tiếp tục code:\n\n${lines}\n`;
}

function badRequest(msg) {
  const err = new Error(msg);
  err.statusCode = 400;
  return err;
}

export async function applyAgentPrompt({ slug, agentId, prompt, parseText = '', maxLen = 600, mutate = null, skipParse = false, baseDir = DEFAULT_PROJECTS_DIR }) {
  const clean = String(prompt || '').trim().slice(0, maxLen);
  if (!clean) throw badRequest('Prompt trống — hãy nhập yêu cầu cho AI Agent.');
  const agent = AGENT_ROSTER[agentId];
  if (!agent) throw badRequest(`AI Agent không tồn tại: ${agentId}`);

  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) throw new Error(`Không tìm thấy dự án "${cleanSlug}".`);
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const bp = meta.blueprint;
  if (!bp) throw new Error('Dự án chưa có bản phân tích AI — hãy chạy quy trình trước.');

  const platList = Array.isArray(meta.platforms) && meta.platforms.length ? meta.platforms : ['android', 'windows'];
  const entry = {
    at: new Date().toISOString(),
    agentId,
    agent: agent.name,
    role: agent.role,
    prompt: clean,
    changes: [],
  };

  if (agentId === 'AGENT-UX-03') {
    if (!skipParse) {
      const r = applyDesignPrompt(String(parseText || clean).slice(0, 8000), bp, platList);
      bp.uiSpec = r.uiSpec;
      entry.changes = r.changesApplied;
    }
    bp.theme = bp.uiSpec.theme;
    bp.accentColor = bp.uiSpec.accentColor;
  } else if (agentId === 'AGENT-BA-02') {
    meta.description = `${meta.description} | ${clean}`.slice(0, 1500);
    bp.requirementTrace = [
      ...(bp.requirementTrace || []),
      { id: `ba-${Date.now().toString(36)}`, label: clean, screen: 'Chờ đội phát triển triển khai' },
    ];
    entry.changes = ['Bổ sung yêu cầu nghiệp vụ vào đặc tả và ma trận truy vết'];
  } else {
    entry.changes = [`Ghi nhận chỉ thị cho ${agent.name} (${agent.role}) vào kế hoạch lập trình và brief Antigravity`];
  }

  if (typeof mutate === 'function') mutate(bp, entry);
  bp.agentDirectives = [...(bp.agentDirectives || []), entry].slice(-40);
  const dirLine = `[Chỉ thị ${agent.name} • ${agent.role}] ${clean}`;
  bp.programmingDirection = [...(bp.programmingDirection || []), dirLine].slice(-20);

  // Rebuild the live design preview with the (possibly) evolved design spec
  const spec = buildAppSpec({
    name: meta.name,
    slug: meta.slug || cleanSlug,
    safeId: meta.safeId || toSafeIdentifier(cleanSlug),
    pkgSlug: cleanSlug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp',
    description: meta.description,
    platforms: platList,
    warrantyMonths: meta.warrantyMonths,
    blueprint: bp,
  });
  // The product type was decided by the analyst; later prompts must not flip it.
  spec.domain = bp.domain || spec.domain;
  spec.domainLabel = bp.domainLabel || spec.domainLabel;

  const html = generateUiPreviewHtml(spec, bp);
  await fs.mkdir(path.join(projectDir, 'ui-preview'), { recursive: true });
  await fs.writeFile(path.join(projectDir, 'ui-preview', 'index.html'), html, 'utf8');
  await fs.mkdir(path.join(projectDir, 'docs'), { recursive: true });
  await fs.writeFile(
    path.join(projectDir, 'docs', 'PROGRAMMING_PLAN.md'),
    buildProgrammingPlanMarkdown(meta.name, bp, platList),
    'utf8'
  );

  // Keep the Antigravity brief in sync: it must carry every agent directive forward.
  const briefPath = path.join(projectDir, 'ANTIGRAVITY_BRIEF.md');
  let brief = (await pathExists(briefPath)) ? await fs.readFile(briefPath, 'utf8') : `# Antigravity Development Brief — ${meta.name}\n`;
  const cut = brief.indexOf(DIRECTIVES_MARKER);
  if (cut >= 0) brief = brief.slice(0, cut);
  brief = `${brief.trimEnd()}\n${directivesSection(bp)}`;
  await fs.writeFile(briefPath, brief, 'utf8');

  meta.blueprint = bp;
  meta.previewUrl = `/preview/${cleanSlug}/`;
  await fs.writeFile(metaPath, JSON.stringify(meta, null, 2), 'utf8');

  return {
    ok: true,
    slug: cleanSlug,
    agentId,
    agent: agent.name,
    entry,
    changes: entry.changes,
    blueprint: bp,
    previewHtml: html,
    previewUrl: `/preview/${cleanSlug}/`,
    meta,
  };
}

// ---------------------------------------------------------------------------
// Studio page: build from a typed prompt or from a brief pasted from another AI.
// ---------------------------------------------------------------------------
const VALID_PLATFORMS = ['android', 'windows', 'web', 'ios'];

export async function applyStudioPrompt({
  mode = 'design',
  slug = '',
  name = '',
  platforms = ['android', 'windows'],
  prompt = '',
  agentId = 'AGENT-UX-03',
  warrantyMonths = 24,
  geminiApiKey = '',
  baseDir = DEFAULT_PROJECTS_DIR,
}) {
  const text = String(prompt || '').trim().slice(0, 8000);
  if (!text) throw badRequest('Prompt trống — hãy gõ hoặc dán prompt vào Studio.');
  const collapsed = text.replace(/\s+/g, ' ').slice(0, 1500);

  if (mode === 'new') {
    const firstLine = text.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || 'Ứng dụng từ Studio';
    const cleanName = (String(name || '').trim() || firstLine.replace(/^[#>*\-\s]+/, '').slice(0, 60)).trim() || 'MRT Studio App';
    const plats = (Array.isArray(platforms) ? platforms : []).filter((p) => VALID_PLATFORMS.includes(p));
    const platList = plats.length ? plats : ['android', 'windows'];
    const bp = await analyzeRequirementPlan({
      name: cleanName,
      description: collapsed,
      platforms: platList,
      warrantyMonths,
      geminiApiKey,
    });
    // Design hints written inside the brief (colours, theme, corners, key size) are applied from the start.
    const d = applyDesignPrompt(text, bp, platList);
    const hasDesign = d.changesApplied.some((c) => !c.startsWith('Ghi nhận yêu cầu tùy biến'));
    if (hasDesign) bp.uiSpec = d.uiSpec;
    const scaf = await scaffoldProject({
      name: cleanName,
      description: collapsed,
      platforms: platList,
      warrantyMonths,
      blueprint: bp,
      baseDir,
    });
    const html = await fs.readFile(path.join(scaf.projectDir, 'ui-preview', 'index.html'), 'utf8');
    return {
      ok: true,
      mode,
      slug: scaf.slug,
      blueprint: scaf.blueprint,
      previewHtml: html,
      previewUrl: scaf.previewUrl,
      meta: scaf.meta,
      changes: [
        `Tạo dự án "${cleanName}" từ prompt (${text.length} ký tự) • ${bp.domainLabel}`,
        `Phân tích ${bp.uiSpec.screens.length} màn hình: ${bp.uiSpec.screens.join(' • ')}`,
        ...(hasDesign ? d.changesApplied : []),
      ],
    };
  }

  if (!slug) throw badRequest('Chưa chọn dự án — hãy chọn dự án hoặc dùng "Tạo app mới từ prompt".');

  if (mode === 'design') {
    return applyAgentPrompt({ slug, agentId: 'AGENT-UX-03', prompt: text, parseText: text, maxLen: 1200, baseDir });
  }
  if (mode === 'agent') {
    return applyAgentPrompt({ slug, agentId, prompt: text, parseText: text, maxLen: 1200, baseDir });
  }
  if (mode !== 'requirements') throw badRequest(`Chế độ Studio không hợp lệ: ${mode}`);

  // mode === 'requirements': the pasted brief replaces the requirements; the approved design is kept.
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) throw new Error(`Không tìm thấy dự án "${cleanSlug}".`);
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  const prev = meta.blueprint || {};
  const platList = Array.isArray(meta.platforms) && meta.platforms.length ? meta.platforms : ['android', 'windows'];
  const bp = await analyzeRequirementPlan({
    name: meta.name,
    description: collapsed,
    platforms: platList,
    warrantyMonths: meta.warrantyMonths || 24,
    geminiApiKey,
  });
  const keep = prev.uiSpec || {};
  bp.uiSpec = {
    ...bp.uiSpec,
    theme: keep.theme || bp.uiSpec.theme,
    accentColor: keep.accentColor || bp.uiSpec.accentColor,
    layoutMode: keep.layoutMode || bp.uiSpec.layoutMode,
    radius: keep.radius || bp.uiSpec.radius,
    keySize: keep.keySize || bp.uiSpec.keySize,
    appIcon: keep.appIcon || '',
  };
  bp.agentDirectives = prev.agentDirectives || [];
  bp.programmingDirection = [
    ...(bp.programmingDirection || []),
    ...bp.agentDirectives.map((d) => `[Chỉ thị ${d.agent} • ${d.role}] ${d.prompt}`),
  ].slice(-20);
  const rev = (Number(prev.revisionNumber) || 1) + 1;
  bp.revisionNumber = rev;
  bp.revision = rev;
  bp.revisionSummary = 'Thay yêu cầu nghiệp vụ bằng prompt dán từ AI (giữ thiết kế đã duyệt)';
  bp.revisionHistory = [
    ...(prev.revisionHistory || []),
    { revision: rev, at: new Date().toISOString(), note: bp.revisionSummary, summary: bp.revisionSummary, agents: ['Minh Thư', 'Huy Hoàng'] },
  ];
  const scaf = await scaffoldProject({
    name: meta.name,
    description: collapsed,
    platforms: platList,
    warrantyMonths: meta.warrantyMonths || 24,
    slugOverride: cleanSlug,
    blueprint: bp,
    baseDir,
  });
  const html = await fs.readFile(path.join(projectDir, 'ui-preview', 'index.html'), 'utf8');
  return {
    ok: true,
    mode,
    slug: cleanSlug,
    blueprint: scaf.blueprint,
    previewHtml: html,
    previewUrl: scaf.previewUrl,
    meta: scaf.meta,
    changes: [bp.revisionSummary, `Màn hình mới: ${bp.uiSpec.screens.join(' • ')}`],
  };
}

// ---------------------------------------------------------------------------
// Gemini inside the Studio design page
// ---------------------------------------------------------------------------
export { generateGeminiBrief, geminiConfigured, listGeminiModels, testGemini, generateGeminiImage };

export async function applyGeminiDesign({ slug, request, apiKey = '', model = '', baseDir = DEFAULT_PROJECTS_DIR }) {
  const req = String(request || '').trim().slice(0, 1200);
  if (!req) throw badRequest('Hãy mô tả phong cách/giao diện bạn muốn để Gemini thiết kế.');
  if (!slug) throw badRequest('Chưa chọn dự án — hãy chọn dự án trước khi nhờ Gemini thiết kế.');
  const { target: projectDir } = resolveProjectDir(slug, baseDir);
  const metaPath = path.join(projectDir, 'project.meta.json');
  if (!(await pathExists(metaPath))) throw new Error(`Không tìm thấy dự án "${slug}".`);
  const meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
  if (!meta.blueprint) throw new Error('Dự án chưa có bản phân tích AI.');

  const g = await designSpecFromGemini({ request: req, blueprint: meta.blueprint, apiKey, model });
  const res = await applyAgentPrompt({
    slug,
    agentId: 'AGENT-UX-03',
    prompt: `[Gemini] ${req}`,
    parseText: g.parsePrompt,
    maxLen: 1200,
    baseDir,
  });
  res.gemini = { summary: g.summary, theme: g.theme, accentColor: g.accent, radius: g.radius, keySize: g.keySize, layoutMode: g.layoutMode };
  res.changes = [`Gemini: ${g.summary}`, ...(res.changes || [])];
  return res;
}

// ---------------------------------------------------------------------------
// App icon created in Studio (Gemini image) -> design preview + Android package
// ---------------------------------------------------------------------------
const ICON_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

function sniffImage(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg';
  if (buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  return '';
}

export async function saveProjectIcon({ slug, data, baseDir = DEFAULT_PROJECTS_DIR }) {
  const buf = Buffer.from(String(data || '').replace(/^data:[^,]+,/, ''), 'base64');
  if (!buf.length) throw badRequest('Ảnh rỗng.');
  if (buf.length > 8 * 1024 * 1024) throw badRequest('Ảnh quá lớn (tối đa 8MB).');
  const mime = sniffImage(buf);
  if (!mime) throw badRequest('Chỉ nhận ảnh PNG, JPEG hoặc WebP.');
  const { target: projectDir, slug: cleanSlug } = resolveProjectDir(slug, baseDir);
  if (!(await pathExists(path.join(projectDir, 'project.meta.json')))) throw new Error(`Không tìm thấy dự án "${cleanSlug}".`);

  const dir = path.join(projectDir, 'ui-preview', 'assets');
  await fs.mkdir(dir, { recursive: true });
  for (const f of await fs.readdir(dir)) if (/^icon-/.test(f)) await fs.rm(path.join(dir, f), { force: true });
  const file = `icon-${Date.now().toString(36)}.${ICON_EXT[mime]}`;
  await fs.writeFile(path.join(dir, file), buf);
  const rel = `assets/${file}`;

  const res = await applyAgentPrompt({
    slug: cleanSlug,
    agentId: 'AGENT-UX-03',
    prompt: 'Dùng ảnh do Gemini tạo làm icon ứng dụng',
    skipParse: true,
    baseDir,
    mutate: (bp, entry) => {
      bp.uiSpec = { ...bp.uiSpec, appIcon: rel };
      entry.changes = ['Đặt icon ứng dụng bằng ảnh Gemini (hiện trong giao diện và đóng gói vào bản Android khi build)'];
    },
  });
  res.icon = { path: rel, bytes: buf.length, mime };
  return res;
}

export async function geminiChat({ slug = '', includeProject = false, baseDir = DEFAULT_PROJECTS_DIR, ...rest }) {
  let context = '';
  if (includeProject && slug) {
    try {
      const { target } = resolveProjectDir(slug, baseDir);
      const meta = JSON.parse(await fs.readFile(path.join(target, 'project.meta.json'), 'utf8'));
      const bp = meta.blueprint || {};
      const ui = bp.uiSpec || {};
      context = [
        `Tên ứng dụng: ${meta.name}`,
        `Loại: ${bp.domainLabel || meta.domainLabel || ''} • Nền tảng: ${(meta.platforms || []).join(', ')}`,
        `Màn hình: ${(ui.screens || []).join(' | ')}`,
        `Thiết kế hiện tại: nền ${ui.theme || 'dark'}, màu nhấn ${ui.accentColor || ''}, bo góc ${ui.radius || 'soft'}, cỡ chữ phím ${ui.keySize || 18}px, bố cục ${ui.layoutMode || 'standard'}`,
        `Yêu cầu gốc: ${String(meta.description || '').slice(0, 400)}`,
        ...(bp.agentDirectives || []).slice(-4).map((d) => `Chỉ thị ${d.agent}: ${String(d.prompt).slice(0, 120)}`),
      ].join('\n');
    } catch { /* project context is optional */ }
  }
  return chatGemini({ ...rest, context });
}

export { probeGeminiModelsQuota };
