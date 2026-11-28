@echo off
chcp 65001 >nul
setlocal EnableExtensions

title STOP MRT SOFT HUB

echo ============================================================
echo   DANG DUNG SERVER MRT SOFT HUB (CONG 5173)
echo ============================================================
echo.

set "FOUND=0"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173 " ^| findstr "LISTENING"') do (
  set "FOUND=1"
  echo [STOP] Dang tat tien trinh PID %%a ...
  taskkill /PID %%a /F >nul 2>&1
)

if "%FOUND%"=="0" (
  echo [INFO] Khong thay server MRT SOFT HUB nao dang chay tren cong 5173.
) else (
  echo [OK] Da dung server MRT SOFT HUB thanh cong!
)

echo.
timeout /t 2 >nul
