import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const SKILL_DIR = path.join(ROOT, 'agensi-skill', 'mrt-soft-hub');
const DIST_DIR = path.join(ROOT, 'agensi-dist');
const ZIP_OUT = path.join(DIST_DIR, 'mrt-soft-hub.zip');

const FORBIDDEN_DIRS = new Set(['node_modules', '.git', 'dist', 'projects', '.vscode']);
const FORBIDDEN_PATTERNS = [
  { name: 'GitHub PAT', regex: /github_pat_[A-Za-z0-9_]+/ },
  { name: 'Classic GH Token', regex: /ghp_[A-Za-z0-9_]{16,}/ },
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z_-]{20,}/ },
  { name: 'OpenAI Key', regex: /\bsk-[A-Za-z0-9]{20,}/ },
  { name: 'Private E: path', regex: /E:\\\\New\\\\SOFT|E:\\New\\SOFT/i },
  { name: 'Private C: Users path', regex: /C:\\\\Users\\\\|C:\\Users\\/i },
];

function validateSkillMd() {
  const skillPath = path.join(SKILL_DIR, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    throw new Error('Missing SKILL.md');
  }
  const md = fs.readFileSync(skillPath, 'utf8');
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error('SKILL.md missing YAML frontmatter block');
  }
  const fm = match[1];
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  const skillName = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '';
  const desc = descMatch ? descMatch[1].trim().replace(/^["']|["']$/g, '') : '';

  if (skillName !== 'mrt-soft-hub') {
    throw new Error(`SKILL.md name "${skillName}" must match folder name "mrt-soft-hub"`);
  }
  if (!desc || desc.length > 1024) {
    throw new Error(`SKILL.md description invalid length (${desc.length})`);
  }
  console.log(`SKILL_MD_OK: name=${skillName} descLen=${desc.length}`);
}

function scanDirectory(dir) {
  let fileCount = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (FORBIDDEN_DIRS.has(ent.name)) {
        throw new Error(`Forbidden directory found in skill package: ${path.join(dir, ent.name)}`);
      }
      fileCount += scanDirectory(path.join(dir, ent.name));
      continue;
    }
    const full = path.join(dir, ent.name);
    if (/\.(bat|cmd|exe|apk)$/i.test(ent.name)) {
      throw new Error(`Forbidden binary/batch script in skill package: ${full}`);
    }
    const text = fs.readFileSync(full, 'utf8');
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(text)) {
        throw new Error(`Security scan failed (${pat.name}) in ${full}`);
      }
    }
    fileCount += 1;
  }
  return fileCount;
}

function runDomAudit() {
  const appDir = path.join(SKILL_DIR, 'app');
  const html = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');
  const ids = new Set([...html.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]));
  const missing = [];

  function scanJs(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) scanJs(p);
      else if (ent.name.endsWith('.js') && ent.name !== 'browserBuilder.js') {
        const txt = fs.readFileSync(p, 'utf8');
        for (const m of txt.matchAll(/getElementById\(\s*['"]([^'"]+)['"]\s*\)/g)) {
          if (!ids.has(m[1])) missing.push(`${path.relative(appDir, p)}:${m[1]}`);
        }
      }
    }
  }
  scanJs(path.join(appDir, 'src'));
  console.log(`DOM_AUDIT_MISSING: ${missing.length}${missing.length ? ' ' + missing.join(',') : ''}`);
  if (missing.length > 0) {
    throw new Error(`Missing DOM IDs: ${missing.join(', ')}`);
  }
}

function buildZipArchive() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  if (fs.existsSync(ZIP_OUT)) fs.unlinkSync(ZIP_OUT);

  if (process.platform === 'win32') {
    const psScript = [
      'Add-Type -AssemblyName System.IO.Compression',
      'Add-Type -AssemblyName System.IO.Compression.FileSystem',
      `$base = '${SKILL_DIR.replace(/'/g, "''")}'`,
      `$out = '${ZIP_OUT.replace(/'/g, "''")}'`,
      '$zip = [System.IO.Compression.ZipFile]::Open($out, [System.IO.Compression.ZipArchiveMode]::Create)',
      'try {',
      '  Get-ChildItem -Path $base -Recurse -File | ForEach-Object {',
      '    $rel = $_.FullName.Substring($base.Length).TrimStart("\\", "/").Replace("\\", "/")',
      '    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null',
      '  }',
      '} finally { $zip.Dispose() }',
    ].join('; ');
    execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });
  } else {
    execFileSync('zip', ['-rq', ZIP_OUT, '.'], {
      cwd: SKILL_DIR,
      stdio: 'inherit',
    });
  }

  const stat = fs.statSync(ZIP_OUT);
  if (stat.size > 50 * 1024 * 1024) {
    throw new Error(`Archive exceeds Agensi 50 MB limit (${stat.size} bytes)`);
  }
  console.log(`ZIP_CREATED: ${ZIP_OUT} (${Math.round(stat.size / 1024)} KB)`);
}

validateSkillMd();
const totalFiles = scanDirectory(SKILL_DIR);
console.log(`SECURITY_SCAN_OK: files=${totalFiles}`);
runDomAudit();
buildZipArchive();
