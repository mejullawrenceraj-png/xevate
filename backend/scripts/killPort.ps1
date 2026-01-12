# PowerShell script to kill process on port 5000
# Usage: .\killPort.ps1

$port = 5000
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -First 1

if ($process) {
    Write-Host "Found process $process using port $port"
    Get-Process -Id $process -ErrorAction SilentlyContinue | Select-Object Id,ProcessName,Path | Format-List
    Write-Host "`nKilling process $process..."
    Stop-Process -Id $process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
    Write-Host "✅ Process killed successfully."
} else {
    Write-Host "No process found on port $port"
}
