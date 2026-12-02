<#
.SYNOPSIS
  Generates the seamless looping hero video (assets/media/hero-loop.mp4) using
  Gemini Omni 1.2 Flash (gemini-omni-1.2-flash) via the Gemini API plugin script.
.EXAMPLE
  $env:GEMINI_API_KEY = "your-google-ai-studio-key"
  .\scripts\generate-hero-video.ps1
#>

$ErrorActionPreference = "Stop"

if (-not $env:GEMINI_API_KEY) {
  Write-Error "GEMINI_API_KEY is not set. Export a valid Google AI Studio API key to `$env:GEMINI_API_KEY and re-run."
}

$Root = Split-Path -Parent $PSScriptRoot
$Poster = Join-Path $Root "assets\images\hero-poster.jpg"
$Output = Join-Path $Root "assets\media\hero-loop.mp4"
$PluginScript = "$env:USERPROFILE\.gemini\config\plugins\gemini-api\skills\gemini-omni-flash-api\scripts\video\generate_video.py"
$VenvPython = "C:\Users\sriva\.gemini\antigravity\brain\b5cc9fd2-61d1-4bdb-9127-33248d4f8001\scratch\gemini-venv\Scripts\python.exe"

if (-not (Test-Path $VenvPython)) {
  $VenvPython = "python"
}

& $VenvPython $PluginScript `
  "Seamless gentle ambient motion loop: soft sunlit breeze and shimmering morning light across the modern apartment windows while the cleaner smoothly wipes the glass pane with the blue microfiber cloth, calm serene residential home atmosphere, steady locked camera." `
  --first-frame $Poster `
  --last-frame $Poster `
  --aspect-ratio 16:9 `
  --resolution 1080p `
  --duration 8 `
  --output $Output

if (Test-Path $Output) {
  $Manifest = Join-Path $Root "js\video-manifest.js"
  Set-Content -Path $Manifest -Value 'window.CLEARY_HERO_VIDEO = "assets/media/hero-loop.mp4";' -Encoding UTF8
  Write-Host "Updated $Manifest -> assets/media/hero-loop.mp4"
}
