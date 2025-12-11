@echo off
REM Run from this script's directory
cd /d "%~dp0"

echo === LifeDash AI — installer & runner ===

rem Check node
node -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo ERROR: Node.js is not installed or not in PATH.
  echo Install Node.js >= 18 from https://nodejs.org/
  pause
  exit /b 1
)

echo Installing dependencies (npm ci)...
npm ci
if %ERRORLEVEL% NEQ 0 (
  echo npm ci failed — trying npm install...
  npm install
  if %ERRORLEVEL% NEQ 0 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

echo Starting development server (npm run dev)...
npm run dev
echo Dev server exited.
pause