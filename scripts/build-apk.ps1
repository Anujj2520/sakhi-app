# SAKHI 2.0 — Automated Windows Debug APK Builder
# Automatically selects JDK 21 or JDK 17 (avoids JDK 26 jlink incompatibilities with Gradle 8.11 / AGP 8.7).
# Usage (from project root in PowerShell):
#   powershell -ExecutionPolicy Bypass -File .\scripts\build-apk.ps1

$ErrorActionPreference = "Stop"

if (-not $env:VITE_API_BASE_URL) {
    $env:VITE_API_BASE_URL = "https://ais-pre-3gkz7rqfoufvtvkehn7u4u-935341980298.asia-southeast1.run.app"
}

Write-Host "`n=== SAKHI 2.0 Android APK Builder ===" -ForegroundColor White
Write-Host "API Base URL: $env:VITE_API_BASE_URL" -ForegroundColor Gray

# Find a compatible JDK (21 preferred, 17 fallback)
$candidatePatterns = @(
    "$env:ProgramFiles\Android\Android Studio\jbr",
    "$env:ProgramFiles\Eclipse Adoptium\jdk-21*",
    "$env:ProgramFiles\Microsoft\jdk-21*",
    "$env:ProgramFiles\Java\jdk-21*",
    "$env:ProgramFiles\Zulu\zulu-21*",
    "$env:USERPROFILE\.jdks\temurin-21*",
    "$env:USERPROFILE\.jdks\jbr-21*",
    "$env:USERPROFILE\.jdks\openjdk-21*",
    "$env:USERPROFILE\.jdks\*21*",
    "$env:ProgramFiles\Eclipse Adoptium\jdk-17*",
    "$env:ProgramFiles\Microsoft\jdk-17*",
    "$env:ProgramFiles\Java\jdk-17*",
    "$env:USERPROFILE\.jdks\*17*"
)

$selectedJdk = $null
foreach ($pattern in $candidatePatterns) {
    $matchesFound = Get-Item -Path $pattern -ErrorAction SilentlyContinue | Sort-Object Name -Descending
    foreach ($match in $matchesFound) {
        if (Test-Path (Join-Path $match.FullName "bin\java.exe")) {
            $selectedJdk = $match.FullName
            break
        }
    }
    if ($selectedJdk) { break }
}

if (-not $selectedJdk) {
    Write-Host "`n[ERROR] No JDK 21 or JDK 17 installation found on this PC." -ForegroundColor Red
    Write-Host "Your current default JDK (JDK 26) is incompatible with Gradle 8.11 / Android API 35." -ForegroundColor Yellow
    Write-Host "`nInstall JDK 21 with one command in PowerShell, then re-run this script:" -ForegroundColor White
    Write-Host "  winget install EclipseAdoptium.Temurin.21.JDK" -ForegroundColor Gray
    exit 1
}

Write-Host "Using JDK: $selectedJdk" -ForegroundColor Green
$env:JAVA_HOME = $selectedJdk
$env:Path = "$selectedJdk\bin;$env:Path"

# Verify java version
Write-Host "`nJava version:" -ForegroundColor Gray
& "$selectedJdk\bin\java.exe" -version

# Detect Android SDK if ANDROID_HOME is not set
if (-not $env:ANDROID_HOME -and -not $env:ANDROID_SDK_ROOT) {
    $defaultSdk = "$env:LOCALAPPDATA\Android\Sdk"
    if (Test-Path $defaultSdk) {
        $env:ANDROID_HOME = $defaultSdk
        $env:ANDROID_SDK_ROOT = $defaultSdk
    }
}
if ($env:ANDROID_HOME) {
    Write-Host "Android SDK: $env:ANDROID_HOME" -ForegroundColor Gray
}

# Build web app & sync into android/
Write-Host "`n[1/3] Building web bundle..." -ForegroundColor White
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "`n[2/3] Syncing web bundle with Capacitor Android..." -ForegroundColor White
npx cap sync android
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Ensure local.properties points to SDK if found
if ($env:ANDROID_HOME) {
    $escapedSdk = $env:ANDROID_HOME -replace '\\', '\\'
    "sdk.dir=$escapedSdk" | Set-Content -Path "android\local.properties" -Encoding ASCII
}

# Build debug APK
Write-Host "`n[3/3] Compiling Debug APK with Gradle..." -ForegroundColor White
Push-Location android
try {
    .\gradlew.bat --stop 2>$null | Out-Null
    .\gradlew.bat assembleDebug --no-daemon
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
    Pop-Location
}

$apkPath = Join-Path (Get-Location) "android\app\build\outputs\apk\debug\app-debug.apk"
if (Test-Path $apkPath) {
    $sizeMb = [Math]::Round((Get-Item $apkPath).Length / 1MB, 2)
    Write-Host "`n[SUCCESS] APK built successfully! ($sizeMb MB)" -ForegroundColor Green
    Write-Host "APK Location: $apkPath" -ForegroundColor White
    Write-Host "Transfer this file to your Android phone and install it." -ForegroundColor Gray
} else {
    Write-Host "`n[ERROR] Gradle finished but APK file was not found at $apkPath" -ForegroundColor Red
    exit 1
}
