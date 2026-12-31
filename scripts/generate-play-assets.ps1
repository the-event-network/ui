#requires -Version 5.1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$sourcePath = Join-Path $root "store/source/appicon.png"
$assetsDir = Join-Path $root "assets"
$storeDir = Join-Path $root "store"

$darkBg = "#0A0A0A"
$themeBg = "#07090F"
$textColor = "#E8EEF8"
$mutedColor = "#A0A8B8"
$accentColor = "#E8A020"

function New-Canvas {
  param(
    [int]$Width,
    [int]$Height,
    [string]$Background,
    [bool]$Opaque
  )
  $pixelFormat = if ($Opaque) { [System.Drawing.Imaging.PixelFormat]::Format24bppRgb } else { [System.Drawing.Imaging.PixelFormat]::Format32bppArgb }
  $bitmap = New-Object System.Drawing.Bitmap $Width, $Height, $pixelFormat
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  if ($Opaque -or $Background) {
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml($Background))
  } else {
    $graphics.Clear([System.Drawing.Color]::Transparent)
  }
  return @{ Bitmap = $bitmap; Graphics = $graphics }
}

function Get-ContentBounds {
  param([System.Drawing.Bitmap]$Bitmap)
  $minX = $Bitmap.Width
  $maxX = -1
  $minY = $Bitmap.Height
  $maxY = -1
  for ($y = 0; $y -lt $Bitmap.Height; $y++) {
    for ($x = 0; $x -lt $Bitmap.Width; $x++) {
      if ($Bitmap.GetPixel($x, $y).A -gt 10) {
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  return New-Object System.Drawing.Rectangle $minX, $minY, ($maxX - $minX + 1), ($maxY - $minY + 1)
}

function Draw-Logo {
  param(
    [System.Drawing.Graphics]$Graphics,
    [System.Drawing.Bitmap]$Logo,
    [System.Drawing.Rectangle]$SourceRect,
    [int]$CanvasWidth,
    [int]$CanvasHeight,
    [int]$FitSize,
    [double]$CenterX = 0.5,
    [double]$CenterY = 0.5
  )
  $scale = [Math]::Min($FitSize / $SourceRect.Width, $FitSize / $SourceRect.Height)
  $width = [int][Math]::Round($SourceRect.Width * $scale)
  $height = [int][Math]::Round($SourceRect.Height * $scale)
  $x = [int][Math]::Round($CanvasWidth * $CenterX - $width / 2)
  $y = [int][Math]::Round($CanvasHeight * $CenterY - $height / 2)
  $dest = New-Object System.Drawing.Rectangle $x, $y, $width, $height
  $Graphics.DrawImage($Logo, $dest, $SourceRect, [System.Drawing.GraphicsUnit]::Pixel)
}

function Save-Png {
  param(
    [System.Drawing.Bitmap]$Bitmap,
    [string]$Path
  )
  $Bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
}

if (-not (Test-Path $sourcePath)) {
  throw "Missing source artwork: $sourcePath"
}

New-Item -ItemType Directory -Force -Path $assetsDir, $storeDir | Out-Null

$logo = New-Object System.Drawing.Bitmap $sourcePath
$bounds = Get-ContentBounds -Bitmap $logo

try {
  $icon = New-Canvas -Width 1024 -Height 1024 -Background $darkBg -Opaque $true
  try {
    Draw-Logo -Graphics $icon.Graphics -Logo $logo -SourceRect $bounds -CanvasWidth 1024 -CanvasHeight 1024 -FitSize 720
    Save-Png -Bitmap $icon.Bitmap -Path (Join-Path $assetsDir "icon.png")
  } finally {
    $icon.Graphics.Dispose()
    $icon.Bitmap.Dispose()
  }

  $adaptive = New-Canvas -Width 1024 -Height 1024 -Background "" -Opaque $false
  try {
    Draw-Logo -Graphics $adaptive.Graphics -Logo $logo -SourceRect $bounds -CanvasWidth 1024 -CanvasHeight 1024 -FitSize 440
    Save-Png -Bitmap $adaptive.Bitmap -Path (Join-Path $assetsDir "adaptive-icon.png")
  } finally {
    $adaptive.Graphics.Dispose()
    $adaptive.Bitmap.Dispose()
  }

  $splash = New-Canvas -Width 512 -Height 512 -Background "" -Opaque $false
  try {
    Draw-Logo -Graphics $splash.Graphics -Logo $logo -SourceRect $bounds -CanvasWidth 512 -CanvasHeight 512 -FitSize 420
    Save-Png -Bitmap $splash.Bitmap -Path (Join-Path $assetsDir "splash-icon.png")
  } finally {
    $splash.Graphics.Dispose()
    $splash.Bitmap.Dispose()
  }

  $playIcon = New-Canvas -Width 512 -Height 512 -Background $darkBg -Opaque $true
  try {
    Draw-Logo -Graphics $playIcon.Graphics -Logo $logo -SourceRect $bounds -CanvasWidth 512 -CanvasHeight 512 -FitSize 396
    Save-Png -Bitmap $playIcon.Bitmap -Path (Join-Path $storeDir "play-icon-512.png")
  } finally {
    $playIcon.Graphics.Dispose()
    $playIcon.Bitmap.Dispose()
  }

  $feature = New-Canvas -Width 1024 -Height 500 -Background $themeBg -Opaque $true
  try {
    $g = $feature.Graphics
    Draw-Logo -Graphics $g -Logo $logo -SourceRect $bounds -CanvasWidth 1024 -CanvasHeight 500 -FitSize 340 -CenterX 0.24 -CenterY 0.5

    $titleFont = New-Object System.Drawing.Font "Segoe UI", 66, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
    $subtitleFont = New-Object System.Drawing.Font "Segoe UI", 26, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
    $titleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($textColor))
    $subtitleBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($mutedColor))
    $accentBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml($accentColor))
    try {
      $titleFormat = New-Object System.Drawing.StringFormat
      $titleFormat.Alignment = [System.Drawing.StringAlignment]::Near
      $g.DrawString("The Event", $titleFont, $titleBrush, 470, 128, $titleFormat)
      $g.DrawString("Network", $titleFont, $titleBrush, 470, 204, $titleFormat)
      $g.FillRectangle($accentBrush, 472, 296, 132, 8)
      $g.DrawString("Find events. Meet people.", $subtitleFont, $subtitleBrush, 470, 330, $titleFormat)
      $titleFormat.Dispose()
    } finally {
      $titleFont.Dispose()
      $subtitleFont.Dispose()
      $titleBrush.Dispose()
      $subtitleBrush.Dispose()
      $accentBrush.Dispose()
    }
    Save-Png -Bitmap $feature.Bitmap -Path (Join-Path $storeDir "play-feature-graphic-1024x500.png")
  } finally {
    $feature.Graphics.Dispose()
    $feature.Bitmap.Dispose()
  }
} finally {
  $logo.Dispose()
}

Get-ChildItem -Path $assetsDir, $storeDir -Recurse -Filter *.png | ForEach-Object {
  $image = [System.Drawing.Image]::FromFile($_.FullName)
  try {
    "{0} {1}x{2} {3} bytes" -f $_.FullName.Substring($root.Length + 1), $image.Width, $image.Height, $_.Length
  } finally {
    $image.Dispose()
  }
}
