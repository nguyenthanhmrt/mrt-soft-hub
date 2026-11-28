@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"

title MRT SOFT HUB — Phong Dieu Hanh 3D & Xuong Build (.APK / .EXE / Web)

echo ============================================================
echo   MRT SOFT HUB — KHOI DONG HE THONG DIEU HANH 3D TREN PC
echo   Thu muc: "%~dp0"
echo   Dia chi: http://localhost:5173/
echo ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [LOI] Khong tim thay Node.js tren may. Hay cai Node.js 18+ truoc khi chay!
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [SETUP] Chua co thu muc node_modules — dang cai dat thu vien...
  call npm install
  if errorlevel 1 (
    echo [LOI] Cai dat npm that bai.
    pause
    exit /b 1
  )
)

netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo [OK] Server MRT SOFT HUB dang chay san tai http://localhost:5173/
  start "" "http://localhost:5173/"
  echo [INFO] Muon tat server, hay chay STOP_MRT_SOFT_HUB.bat
  timeout /t 3 >nul
  exit /b 0
)

echo [START] Dang khoi dong may chu Vite + Xuong Build .APK / .EXE + CIT Voice...
echo [HUONG DAN] Nhan Ctrl+C hoac dong cua so nay de tat server.
echo.

rem Tu mo trinh duyet sau 2 giay trong tien trinh nen
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5173/"

call npm run dev -- --port 5173 --strictPort

echo.
echo [STOP] Server da dung.
pause
