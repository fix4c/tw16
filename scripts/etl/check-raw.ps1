[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location "C:\Users\Administrator\projects\tw16"

$cats = @("pharmacy","long-term-care","smoking-cessation","medical-device",
          "nursing-home","postpartum-care","animal-hospital","nursery",
          "health-center","blood-donation")

Write-Host "=== raw/ 数据源检查 ===" -ForegroundColor Cyan
foreach ($cat in $cats) {
  $dir = "raw\$cat"
  if (-not (Test-Path $dir)) { "{0,-20} ⏭️ 目录不存在" -f $cat; continue }
  $csvs = Get-ChildItem "$dir\*.csv" -ErrorAction SilentlyContinue
  if ($csvs.Count -eq 0) { "{0,-20} ⏭️ 无 CSV" -f $cat; continue }

  $valid = 0; $invalid = 0
  foreach ($f in $csvs) {
    if ($f.Length -lt 1000) { $invalid++; continue }
    $head = Get-Content $f.FullName -TotalCount 1 -Encoding UTF8 -ErrorAction SilentlyContinue
    if ($head -match "<!DOCTYPE|<html") { $invalid++ } else { $valid++ }
  }
  $totalKB = [math]::Round(($csvs | Measure-Object Length -Sum).Sum / 1KB, 1)
  "{0,-20} ✅{1} 个有效 / ❌{2} 个无效 / 合计 {3} KB" -f $cat, $valid, $invalid, $totalKB
}
