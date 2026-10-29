# Partyfest Decoration - PowerShell Dev Server Launcher
$env:Path = ($env:Path -split ';' | Where-Object { $_ -ne 'C:\Program Files\nodejs\node_modules\npm\bin' }) -join ';'
& "C:\Program Files\nodejs\npm.cmd" run dev
