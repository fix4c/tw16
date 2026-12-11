param(
  [Parameter(Mandatory=$true)][string]$Category,
  [Parameter(Mandatory=$true)][string]$Name,
  [Parameter(Mandatory=$true)][string]$Url
)
$ErrorActionPreference = "Stop"
$dir = Join-Path (Get-Location) "raw\$Category"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$out = Join-Path $dir "$Name.csv"
Invoke-WebRequest -Uri $Url -OutFile $out -UseBasicParsing -TimeoutSec 120
$bytes = [System.IO.File]::ReadAllBytes($out)
$head = [System.Text.Encoding]::UTF8.GetString($bytes, 0, [Math]::Min(300, $bytes.Length))
if ($head -match "<html|<!DOCTYPE") {
  Remove-Item $out
  throw "抓到的是網頁不是 CSV，請從資料集頁面複製真正的 CSV 下載連結"
}
"{0}  {1} KB" -f $out, [math]::Round((Get-Item $out).Length/1KB,1)
"--- 欄位列 ---"
Get-Content $out -TotalCount 2 -Encoding UTF8
