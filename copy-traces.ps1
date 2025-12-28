# PowerShell version of copy-traces script
$ErrorActionPreference = "SilentlyContinue"

New-Item -ItemType Directory -Force -Path "dashboard\public\traces" | Out-Null
Copy-Item "traces\*.json" -Destination "dashboard\public\traces\" -ErrorAction SilentlyContinue

$traceFiles = Get-ChildItem "dashboard\public\traces\*.json" -ErrorAction SilentlyContinue
if ($traceFiles) {
    $fileList = $traceFiles | ForEach-Object { $_.Name } | ConvertTo-Json -Compress
    $fileList = $fileList -replace '^\[', '[' -replace '\]$', ']'
    Set-Content -Path "dashboard\public\traces\list.json" -Value $fileList
} else {
    Set-Content -Path "dashboard\public\traces\list.json" -Value "[]"
}

Write-Host " Traces copied to dashboard/public/traces/"

