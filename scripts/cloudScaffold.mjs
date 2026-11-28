import fs from 'node:fs/promises';
import path from 'node:path';

function toSlug(raw) {
  const s = String(raw || 'mrt-app')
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

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeStr(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, ' ');
}

function extractBullets(desc) {
  const parts = String(desc || '')
    .split(/[;.\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  return parts.length > 0
    ? parts.slice(0, 6)
    : ['Quản lý dữ liệu trung tâm', 'Đồng bộ thời gian thực', 'Báo cáo KPI & bảo hành SLA'];
}

async function writeOut(outDir, relPath, content) {
  const full = path.join(outDir, relPath);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, content, 'utf8');
}

function buildHtmlApp({ appName, description, platforms, warrantyMonths, slug, bullets }) {
  const platText = platforms.map((p) => p.toUpperCase()).join(' • ');
  const seedRows = bullets.slice(0, 3).map((b, i) => ({
    id: `REC-${101 + i}`,
    title: b,
    note: 'Khởi tạo từ MRT Cloud Build',
    status: i === 0 ? 'done' : 'active',
    createdAt: 'Hôm nay',
  }));
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeXml(appName)} — MRT Cloud App</title>
  <style>
    body { margin:0; font-family:system-ui,sans-serif; background:#0b1120; color:#f8fafc; padding:20px; }
    .wrap { max-width:980px; margin:0 auto; display:flex; flex-direction:column; gap:14px; }
    .card { background:#111c33; border:1px solid rgba(56,189,248,0.3); border-radius:14px; padding:16px; }
    h1 { margin:0; color:#38bdf8; font-size:22px; }
    .meta { font-size:12px; color:#7dd3fc; margin-top:4px; }
    .kpis { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px; }
    .kpi-v { font-size:24px; font-weight:800; color:#34d399; }
    input, button { padding:8px 12px; border-radius:8px; border:1px solid rgba(56,189,248,0.35); background:#172542; color:#f8fafc; }
    button { background:#38bdf8; color:#041320; font-weight:700; cursor:pointer; }
    .row { display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:#172542; border-radius:8px; margin-top:8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>${escapeXml(appName)}</h1>
      <div class="meta">Nền tảng: ${escapeXml(platText)} • Bảo hành ${warrantyMonths} tháng • MRT Cloud Build</div>
      <p style="color:#cbd5e1">${escapeXml(description || appName)}</p>
    </div>
    <div class="kpis">
      <div class="card"><div>Tổng bản ghi</div><div class="kpi-v" id="k-total">0</div></div>
      <div class="card"><div>Hoàn tất</div><div class="kpi-v" id="k-done">0</div></div>
    </div>
    <div class="card">
      <form id="f" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <input id="t" placeholder="Tên mục mới..." required style="flex:1;min-width:180px;" />
        <button type="submit">+ Thêm</button>
      </form>
      <div id="list"></div>
    </div>
  </div>
  <script>
    const K = 'mrt_cloud_${slug}';
    let rows = JSON.parse(localStorage.getItem(K) || 'null') || ${JSON.stringify(seedRows)};
    function render() {
      localStorage.setItem(K, JSON.stringify(rows));
      document.getElementById('k-total').textContent = rows.length;
      document.getElementById('k-done').textContent = rows.filter(r => r.status === 'done').length;
      document.getElementById('list').innerHTML = rows.map((r, i) =>
        '<div class="row"><span><b>' + r.title + '</b> (' + r.status + ')</span><div>' +
        '<button type="button" onclick="rows[' + i + '].status=rows[' + i + '].status===\\'done\\'?\\'active\\':\\'done\\';render()">✓</button> ' +
        '<button type="button" onclick="rows.splice(' + i + ',1);render()">✕</button></div></div>'
      ).join('');
    }
    document.getElementById('f').onsubmit = (e) => {
      e.preventDefault();
      rows.unshift({ id: 'REC-' + Date.now(), title: document.getElementById('t').value.trim(), status: 'active' });
      document.getElementById('t').value = '';
      render();
    };
    render();
  </script>
</body>
</html>`;
}

async function main() {
  const metaOnly = process.argv.includes('--meta-only');
  const appName = (process.env.APP_NAME || 'MRT Cloud App').trim();
  const slug = toSlug(process.env.APP_SLUG || appName);
  const safeId = toSafeIdentifier(slug);
  const pkgSlug = slug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'mrtapp';
  const platforms = String(process.env.APP_PLATFORMS || 'android,windows,web')
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  const description = (process.env.APP_DESC || appName).trim();
  const warrantyMonths = Number(process.env.APP_WARRANTY) || 24;
  const buildId = String(process.env.BUILD_ID || Date.now().toString(36)).replace(/[^a-zA-Z0-9_-]/g, '');
  const outDir = path.resolve(process.env.OUT_DIR || path.join(process.cwd(), 'cloud-out'));

  const summary = {
    appName,
    slug,
    safeId,
    pkgSlug,
    platforms,
    buildId,
    tagName: `build-${slug}-${buildId}`,
    outDir,
  };

  if (metaOnly) {
    console.log(JSON.stringify(summary));
    return;
  }

  const bullets = extractBullets(description);

  if (platforms.includes('android')) {
    await writeOut(
      outDir,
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

    await writeOut(
      outDir,
      'android/gradle.properties',
      `org.gradle.jvmargs=-Xmx3072m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nkotlin.code.style=official\n`
    );

    await writeOut(
      outDir,
      'android/build.gradle.kts',
      `plugins {
  id("com.android.application") version "8.7.2" apply false
  id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`
    );

    await writeOut(
      outDir,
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

    await writeOut(
      outDir,
      'android/app/src/main/res/values/strings.xml',
      `<resources>\n  <string name="app_name">${escapeXml(appName)}</string>\n</resources>\n`
    );

    await writeOut(
      outDir,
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

    const bulletsEsc = bullets.map((b, i) => `${i + 1}. ${escapeStr(b)}`).join('\\n');
    await writeOut(
      outDir,
      `android/app/src/main/java/com/mrtsofthub/${pkgSlug}/MainActivity.kt`,
      `package com.mrtsofthub.${pkgSlug}

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

class MainActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val root = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setBackgroundColor(Color.parseColor("#0B1120"))
      setPadding(48, 64, 48, 48)
    }

    val title = TextView(this).apply {
      text = "${escapeStr(appName)}"
      textSize = 24f
      setTypeface(null, Typeface.BOLD)
      setTextColor(Color.parseColor("#38BDF8"))
    }

    val badge = TextView(this).apply {
      text = "MRT SOFT HUB • CLOUD BUILD APK • Bảo hành ${warrantyMonths} tháng"
      textSize = 13f
      setTextColor(Color.parseColor("#34D399"))
      setPadding(0, 10, 0, 24)
    }

    val descView = TextView(this).apply {
      text = "${escapeStr(description)}\\n\\nTính năng cốt lõi:\\n${bulletsEsc}"
      textSize = 16f
      setTextColor(Color.parseColor("#E2E8F0"))
      setPadding(0, 0, 0, 32)
    }

    val statusView = TextView(this).apply {
      text = "Trạng thái: Sẵn sàng vận hành trên Android"
      textSize = 14f
      setTextColor(Color.parseColor("#7DD3FC"))
      setPadding(0, 24, 0, 0)
    }

    val btnSync = Button(this).apply {
      text = "Kiểm tra & Đồng bộ dữ liệu"
      gravity = Gravity.CENTER
      setBackgroundColor(Color.parseColor("#0EA5E9"))
      setTextColor(Color.WHITE)
      setOnClickListener {
        statusView.text = "Đã đồng bộ thành công lúc " + android.text.format.DateFormat.format("HH:mm:ss", java.util.Date())
      }
    }

    root.addView(title)
    root.addView(badge)
    root.addView(descView)
    root.addView(btnSync)
    root.addView(statusView)

    val scroll = ScrollView(this).apply {
      setBackgroundColor(Color.parseColor("#0B1120"))
      addView(root)
    }
    setContentView(scroll)
  }
}
`
    );
  }

  if (platforms.includes('windows')) {
    await writeOut(
      outDir,
      `windows/${safeId}.csproj`,
      `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <UseWindowsForms>true</UseWindowsForms>
    <ImplicitUsings>enable</ImplicitUsings>
    <EnableWindowsTargeting>true</EnableWindowsTargeting>
    <PublishSingleFile>true</PublishSingleFile>
    <IncludeNativeLibrariesForSelfExtract>true</IncludeNativeLibrariesForSelfExtract>
    <AssemblyName>${safeId}</AssemblyName>
  </PropertyGroup>
</Project>
`
    );

    await writeOut(
      outDir,
      'windows/Program.cs',
      `namespace ${safeId};

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}
`
    );

    const featureItems = bullets.map((b) => `"• ${escapeStr(b)}"`).join(', ');
    await writeOut(
      outDir,
      'windows/MainForm.cs',
      `using System.Drawing;
using System.Windows.Forms;

namespace ${safeId};

public class MainForm : Form
{
    private readonly Label _statusLabel;

    public MainForm()
    {
        Text = "${escapeStr(appName)} — MRT CLOUD BUILD";
        Size = new Size(840, 520);
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(15, 23, 42);
        ForeColor = Color.FromArgb(248, 250, 252);
        Font = new Font("Segoe UI", 10F);

        var title = new Label
        {
            Text = "${escapeStr(appName)}",
            Font = new Font("Segoe UI", 16F, FontStyle.Bold),
            ForeColor = Color.FromArgb(56, 189, 248),
            AutoSize = true,
            Location = new Point(24, 18)
        };

        var sub = new Label
        {
            Text = "Xây dựng bởi MRT Cloud Build • Bảo hành ${warrantyMonths} tháng • .NET 8 Windows",
            ForeColor = Color.FromArgb(148, 163, 184),
            AutoSize = true,
            Location = new Point(26, 54)
        };

        var listBox = new ListBox
        {
            Location = new Point(24, 92),
            Size = new Size(774, 280),
            BackColor = Color.FromArgb(30, 41, 59),
            ForeColor = Color.FromArgb(241, 245, 249),
            BorderStyle = BorderStyle.FixedSingle,
            Font = new Font("Segoe UI", 11F),
            ItemHeight = 32
        };
        listBox.Items.AddRange(new object[] { ${featureItems} });

        _statusLabel = new Label
        {
            Text = "Trạng thái: Sẵn sàng vận hành",
            Location = new Point(24, 390),
            AutoSize = true,
            ForeColor = Color.FromArgb(110, 231, 183),
            Font = new Font("Segoe UI", 10.5F, FontStyle.Bold)
        };

        var btn = new Button
        {
            Text = "Kiểm tra & Đồng bộ dữ liệu",
            Location = new Point(24, 425),
            Size = new Size(250, 38),
            BackColor = Color.FromArgb(14, 165, 233),
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = new Font("Segoe UI", 10F, FontStyle.Bold)
        };
        btn.FlatAppearance.BorderSize = 0;
        btn.Click += (_, _) => _statusLabel.Text = $"Đã đồng bộ thành công lúc {DateTime.Now:HH:mm:ss}";

        Controls.AddRange(new Control[] { title, sub, listBox, _statusLabel, btn });
    }
}
`
    );
  }

  if (platforms.includes('web')) {
    const html = buildHtmlApp({ appName, description, platforms, warrantyMonths, slug, bullets });
    await writeOut(outDir, `web/${slug}-app.html`, html);
  }

  console.log(JSON.stringify(summary));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
