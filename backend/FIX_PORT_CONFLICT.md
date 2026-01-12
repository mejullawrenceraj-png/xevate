# Fix Port 5000 Conflict

## Quick Fix Script

If you're getting `EADDRINUSE: address already in use :::5000`, use this PowerShell command:

```powershell
# Find and kill process on port 5000
$proc = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -First 1
if ($proc) {
    Write-Host "Killing process $proc..."
    Stop-Process -Id $proc -Force
    Write-Host "✅ Process killed successfully."
}
```

## Alternative Method (Using taskkill)

```powershell
# Find the process
netstat -ano | findstr :5000

# Kill it (replace PID with actual process ID)
taskkill /F /PID <PID>
```

## One-Liner Command

```powershell
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -First 1 | ForEach-Object { Stop-Process -Id $_ -Force; Write-Host "✅ Killed process $_" }
```

## Why This Happens

- Another instance of the server is still running
- The previous server didn't shut down cleanly
- Port 5000 is being used by another application

## Prevention

- Always stop the server properly (Ctrl+C)
- Check for running processes before starting: `Get-Process node | Where-Object {$_.Path -like "*Xebia LMS*"}`
