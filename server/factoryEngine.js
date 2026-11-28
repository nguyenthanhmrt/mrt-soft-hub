import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const DEFAULT_PROJECTS_DIR = path.resolve(process.cwd(), 'projects');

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

export async function getToolchainStatus(baseDir = DEFAULT_PROJECTS_DIR) {
  const [gitRes, ghRes, dotnetRes, nodeRes, gradleExe] = await Promise.all([
    runTool('git', ['--version']),
    runTool('gh', ['auth', 'status']),
    runTool('dotnet', ['--version']),
    runTool('node', ['-v']),
    findGradleExecutable(),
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
    github: { ok: ghRes.ok && Boolean(githubUser), user: githubUser },
    dotnet: { ok: dotnetRes.ok, version: dotnetRes.stdout },
    node: { ok: nodeRes.ok, version: nodeRes.stdout },
    androidSdk: { ok: Boolean(androidSdkPath), path: androidSdkPath },
    gradle: { ok: Boolean(gradleExe), path: gradleExe || '' },
  };
}

export async function scaffoldProject({
  name,
  platforms = ['windows', 'android'],
  description = '',
  warrantyMonths = 24,
  slugOverride = null,
  baseDir = DEFAULT_PROJECTS_DIR,
}) {
  const cleanName = (name || 'MRT Smart App').trim();
  const slug = slugOverride ? resolveProjectDir(slugOverride, baseDir).slug : toSlug(cleanName);
  const { target: projectDir } = resolveProjectDir(slug, baseDir);
  const safeId = toSafeIdentifier(slug);
  const platList = Array.isArray(platforms) && platforms.length > 0 ? platforms : ['windows'];
  const bullets = extractBullets(description);
  const createdFiles = [];
  const logs = [];

  await fs.mkdir(projectDir, { recursive: true });
  await fs.mkdir(path.join(projectDir, 'docs'), { recursive: true });

  const writeProjFile = async (relPath, content) => {
    const full = path.join(projectDir, relPath);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content, 'utf8');
    createdFiles.push(relPath);
  };

  // 1. Core Docs & Antigravity IDE Brief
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
      `- **Android**: Kotlin + Jetpack Compose (\`android/\`)\n` +
      `- **Đóng gói phát hành**: \`release/\`\n`
  );

  await writeProjFile(
    'ANTIGRAVITY_BRIEF.md',
    `# Antigravity Development Brief — ${cleanName}\n\n` +
      `Mở thư mục \`${projectDir}\` trong **Antigravity** và dùng prompt sau để phát triển sâu thêm:\n\n` +
      `> Hãy đọc \`docs/SRS.md\` và mã nguồn hiện có trong thư mục này, sau đó mở rộng đầy đủ giao diện, cơ sở dữ liệu cục bộ và kiểm thử tự động cho các nền tảng: ${platList.join(', ')}.\n`
  );

  // 2. Real Windows C# .NET 10 WinForms App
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

    const featureItems = bullets.map((b) => `"• ${escapeCSharp(b)}"`).join(', ');
    const mainFormCs = `using System.Drawing;
using System.Windows.Forms;

namespace ${safeId};

public class MainForm : Form
{
    private readonly Label _clockLabel;
    private readonly Label _statusLabel;

    public MainForm()
    {
        Text = "${escapeCSharp(cleanName)} — MRT SOFT HUB";
        Size = new Size(860, 560);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(15, 23, 42);
        ForeColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 10F, FontStyle.Regular);

        var header = new Panel
        {
            Dock = DockStyle.Top,
            Height = 76,
            BackColor = Color.FromArgb(11, 17, 29),
            Padding = new Padding(20, 14, 20, 10)
        };

        var title = new Label
        {
            Text = "${escapeCSharp(cleanName)}",
            Font = new Font("Segoe UI", 16F, FontStyle.Bold),
            ForeColor = Color.FromArgb(56, 189, 248),
            AutoSize = true,
            Location = new Point(20, 12)
        };

        var sub = new Label
        {
            Text = "Xây dựng bởi MRT SOFT HUB • Bảo hành ${warrantyMonths} tháng • .NET 10 Windows",
            Font = new Font("Segoe UI", 9.5F),
            ForeColor = Color.FromArgb(148, 163, 184),
            AutoSize = true,
            Location = new Point(22, 44)
        };

        _clockLabel = new Label
        {
            Text = DateTime.Now.ToString("HH:mm:ss"),
            Font = new Font("Consolas", 13F, FontStyle.Bold),
            ForeColor = Color.FromArgb(52, 211, 153),
            AutoSize = true,
            Anchor = AnchorStyles.Top | AnchorStyles.Right,
            Location = new Point(720, 24)
        };

        header.Controls.AddRange(new Control[] { title, sub, _clockLabel });

        var listBox = new ListBox
        {
            Location = new Point(24, 100),
            Size = new Size(796, 300),
            BackColor = Color.FromArgb(30, 41, 59),
            ForeColor = Color.FromArgb(241, 245, 249),
            BorderStyle = BorderStyle.FixedSingle,
            Font = new Font("Segoe UI", 11F),
            ItemHeight = 32
        };
        listBox.Items.AddRange(new object[] { ${featureItems} });

        _statusLabel = new Label
        {
            Text = "Trạng thái hệ thống: Sẵn sàng vận hành",
            Location = new Point(24, 420),
            AutoSize = true,
            ForeColor = Color.FromArgb(110, 231, 183),
            Font = new Font("Segoe UI", 10.5F, FontStyle.Bold)
        };

        var actionBtn = new Button
        {
            Text = "Kiểm tra kết nối & Đồng bộ dữ liệu",
            Location = new Point(24, 456),
            Size = new Size(280, 40),
            BackColor = Color.FromArgb(14, 165, 233),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold)
        };
        actionBtn.FlatAppearance.BorderSize = 0;
        actionBtn.Click += (_, _) =>
        {
            _statusLabel.Text = $"Đã đồng bộ thành công lúc {DateTime.Now:HH:mm:ss} — SLA 99.98%";
        };

        Controls.AddRange(new Control[] { header, listBox, _statusLabel, actionBtn });

        var timer = new System.Windows.Forms.Timer { Interval = 1000 };
        timer.Tick += (_, _) => _clockLabel.Text = DateTime.Now.ToString("HH:mm:ss");
        timer.Start();
    }
}
`;

    await writeProjFile(`windows/${safeId}.csproj`, csproj);
    await writeProjFile('windows/Program.cs', programCs);
    await writeProjFile('windows/MainForm.cs', mainFormCs);
    logs.push(`[WIN] Tạo mã nguồn C# .NET 10 WinForms tại windows/${safeId}.csproj`);
  }

  // 3. Real Web Application
  if (platList.includes('web')) {
    await writeProjFile(
      'web/package.json',
      JSON.stringify({ name: `${slug}-web`, version: '1.0.0', private: true, type: 'module' }, null, 2)
    );
    await writeProjFile(
      'web/index.html',
      `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(cleanName)}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main class="app-shell">
    <header>
      <span class="badge">MRT SOFT HUB • WEB APP</span>
      <h1>${escapeHtml(cleanName)}</h1>
      <p>${escapeHtml(description || cleanName)}</p>
    </header>
    <section class="card">
      <h2>Danh sách module nghiệp vụ</h2>
      <ul id="feature-list">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      <button id="btn-sync">Kiểm tra đồng bộ</button>
      <p id="sync-status"></p>
    </section>
  </main>
  <script type="module" src="./app.js"></script>
</body>
</html>
`
    );
    await writeProjFile(
      'web/styles.css',
      `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 32px; }
.app-shell { max-width: 820px; margin: 0 auto; }
.badge { display: inline-block; padding: 4px 10px; border-radius: 6px; background: rgba(56,189,248,0.2); color: #7dd3fc; font-size: 12px; font-weight: 700; }
.card { margin-top: 20px; padding: 20px; border-radius: 12px; background: #1e293b; border: 1px solid rgba(148,163,184,0.25); }
button { margin-top: 12px; padding: 10px 16px; border-radius: 8px; border: none; background: #0ea5e9; color: #fff; font-weight: 700; cursor: pointer; }
`
    );
    await writeProjFile(
      'web/app.js',
      `const btn = document.getElementById('btn-sync');
const statusEl = document.getElementById('sync-status');
if (btn && statusEl) {
  btn.addEventListener('click', () => {
    statusEl.textContent = 'Đồng bộ thành công lúc ' + new Date().toLocaleTimeString('vi-VN');
  });
}
`
    );
    logs.push('[WEB] Tạo ứng dụng Web tại web/index.html');
  }

  // 4. Real Android Kotlin + Jetpack Compose Project Structure
  if (platList.includes('android')) {
    const pkgSlug = slug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp';
    const tools = await getToolchainStatus(baseDir);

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
    await writeProjFile(
      'android/app/src/main/res/values/strings.xml',
      `<resources>\n  <string name="app_name">${escapeHtml(cleanName)}</string>\n</resources>\n`
    );
    await writeProjFile(
      'android/app/src/main/AndroidManifest.xml',
      `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:label="@string/app_name">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`
    );
    await writeProjFile(
      `android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`,
      `package com.mrtsofthub.${pkgSlug}

import android.app.Activity
import android.os.Bundle
import android.widget.TextView

class MainActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val tv = TextView(this)
    tv.text = "${escapeCSharp(cleanName)} — MRT SOFT HUB"
    setContentView(tv)
  }
}
`
    );
    if (tools.androidSdk.ok) {
      const sdkEsc = tools.androidSdk.path.replace(/\\/g, '\\\\');
      await writeProjFile('android/local.properties', `sdk.dir=${sdkEsc}\n`);
    }
    logs.push(`[ANDROID] Tạo mã nguồn Kotlin Android tại android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`);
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
    name: cleanName,
    slug,
    safeId,
    platforms: platList,
    description: description || cleanName,
    warrantyMonths: Number(warrantyMonths) || 24,
    createdAt: new Date().toISOString(),
    lastBuildAt: null,
    outputs: [],
    githubUrl: null,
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

  // 1. Real Windows .NET Build -> actual .exe on disk
  if (meta.platforms.includes('windows')) {
    const winDir = path.join(projectDir, 'windows');
    const csprojName = `${meta.safeId}.csproj`;
    const outWinDir = path.join(releaseDir, 'windows');
    logs.push(`[WIN] Đang biên dịch dotnet publish ${csprojName} -c Release ...`);

    const pubRes = await runTool(
      'dotnet',
      ['publish', csprojName, '-c', 'Release', '-o', outWinDir, '--nologo'],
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
  return list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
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
