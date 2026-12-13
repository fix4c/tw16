$ErrorActionPreference = "Continue"
Set-Location "C:\Users\Administrator\projects\tw16"
Write-Output "=== $(Get-Date -Format s) start ==="

git pull --rebase --autostash 2>&1 | ForEach-Object { "$_" }
if ($LASTEXITCODE -ne 0) { Write-Output "git pull failed"; exit 1 }

node scripts/fetch-clinics.mjs 2>&1 | ForEach-Object { "$_" }
if ($LASTEXITCODE -ne 0) { Write-Output "fetch failed or guard aborted; old data kept"; exit 1 }

git add data/clinics.json data/clinic-hours.json
git diff --cached --quiet -- data/clinics.json data/clinic-hours.json
if ($LASTEXITCODE -eq 0) { Write-Output "no changes"; exit 0 }

git commit -m "chore: daily clinics data update (local)" -- data/clinics.json data/clinic-hours.json 2>&1 | ForEach-Object { "$_" }
git push 2>&1 | ForEach-Object { "$_" }
if ($LASTEXITCODE -ne 0) { Write-Output "git push failed"; exit 1 }
Write-Output "=== done ==="
