$ErrorActionPreference = "Continue"
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$emulator = "$sdk\emulator\emulator.exe"
$adb = "$sdk\platform-tools\adb.exe"
$proj = Split-Path -Parent $PSScriptRoot
$apk = Join-Path $proj "dist\diablo-pizza-debug.apk"
if (-not (Test-Path $apk)) { $apk = Join-Path $proj "dist\diablo-pizza.apk" }

Write-Host "Starting DiabloPixel Android 15 Emulator..." -ForegroundColor Cyan
Start-Process -FilePath $emulator -ArgumentList "-avd", "DiabloPixel", "-gpu", "auto", "-no-snapshot-load"

Write-Host "Waiting for Android device to boot..." -ForegroundColor Yellow
& $adb wait-for-device
for ($i = 0; $i -lt 90; $i++) {
    $boot = (& $adb shell getprop sys.boot_completed 2>$null).Trim()
    if ($boot -eq "1") { break }
    Start-Sleep -Seconds 2
}

Write-Host "Installing APK: $apk" -ForegroundColor Green
& $adb install -r $apk
Write-Host "Launching DIABLO app..." -ForegroundColor Green
& $adb shell am start -n com.diablo.pizza/.MainActivity
Write-Host ""
Write-Host "Ready! For live WebView DevTools debugging open in Chrome: chrome://inspect/#devices" -ForegroundColor Cyan
