param(
    [Parameter(Mandatory = $true)][string]$GamePath,
    [string]$IconPath,
    [string]$DesktopPath
)
$ErrorActionPreference = 'Stop'
$GamePath = (Resolve-Path -LiteralPath $GamePath).Path
if (-not $DesktopPath) {
    $DesktopPath = [Environment]::GetFolderPath('Desktop')
}
if (-not (Test-Path -LiteralPath $DesktopPath)) {
    throw "Desktop folder not found: $DesktopPath"
}
$lnkPath = Join-Path $DesktopPath 'Moonlander.lnk'
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($lnkPath)
$sc.TargetPath = $GamePath
$sc.WorkingDirectory = Split-Path -Parent $GamePath
$sc.Description = 'Play Moonlander'
if ($IconPath -and (Test-Path -LiteralPath $IconPath)) {
    $iconFull = (Resolve-Path -LiteralPath $IconPath).Path
    $sc.IconLocation = "$iconFull,0"
}
$sc.Save()
Write-Output "Created $lnkPath"
