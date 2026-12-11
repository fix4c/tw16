[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "C:\Users\Administrator\projects\tw16"
Set-Location $base

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# ── 确保目录存在 ──
$cats = @("nursery","animal-hospital","health-center","blood-donation")
foreach ($c in $cats) { New-Item -ItemType Directory -Force -Path "$base\raw\$c" | Out-Null }

# ── 辅助函数：尝试从资源页解析出 CSV 直链 ──
function Resolve-CsvLink {
    param([string]$PageUrl)
    try {
        $html = (Invoke-WebRequest -Uri $PageUrl -UseBasicParsing -TimeoutSec 30).Content
        # data.gov.tw 资源页常见模式：<a href="...download..." ...>CSV</a>
        $m = [regex]::Match($html, 'href="([^"]*(?:download|\.csv|\.json)[^"]*)"', 'IgnoreCase')
        if ($m.Success) { return $m.Groups[1].Value }
    } catch {}
    return $null
}

# ═══════════════════════════════════════════════
# ① 新北市 托婴（OpenAPI JSON → CSV）
# ═══════════════════════════════════════════════
Write-Host "`n=== ① 新北市托婴（OpenAPI）===" -ForegroundColor Cyan
$ntpcApi = "https://data.ntpc.gov.tw/api/v1/openapi/units/1100000"
try {
    $json = Invoke-RestMethod -Uri $ntpcApi -TimeoutSec 60
    # 取第一个数据集（私立托嬰機構名冊）
    $records = $json[0].data
    if (-not $records) { $records = $json.data }
    if ($records -and $records.Count -gt 0) {
        $records | Export-Csv -Path "$base\raw\nursery\newtaipei.csv" -NoTypeInformation -Encoding UTF8
        Write-Host "✅ 新北托婴: $($records.Count) 笔 → raw\nursery\newtaipei.csv" -ForegroundColor Green
    } else {
        Write-Host "⚠️ OpenAPI 返回空，请手动从 https://data.ntpc.gov.tw/datasets/69CECDB0-7796-48DF-84E5-99E4F1274245 下载" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ OpenAPI 失败: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "   手动：https://data.ntpc.gov.tw/datasets/69CECDB0-7796-48DF-84E5-99E4F1274245" -ForegroundColor Yellow
}

# ═══════════════════════════════════════════════
# ② 其他数据集：尝试自动解析 + 下载
# ═══════════════════════════════════════════════
$targets = @(
    @{ Name="台北托婴-准公共化"; Page="https://data.taipei/dataset/detail?id=aeaaa517-089c-42a7-ad5b-60fef89c3545"; Out="raw\nursery\taipei.csv" },
    @{ Name="台北托婴-公办民营"; Page="https://data.taipei/dataset/detail?id=9c9a3f77-8340-48d8-bc0e-f9155521b758"; Out="raw\nursery\taipei-public.csv" },
    @{ Name="桃园动物医院"; Page="https://opendata.tycg.gov.tw/datalist/6d5ef140-65c4-486c-9e52-1b49459fa2ce"; Out="raw\animal-hospital\taoyuan.csv" },
    @{ Name="台中动物医院"; Page="https://data.gov.tw/dataset/83762"; Out="raw\animal-hospital\taichung.csv" },
    @{ Name="台南动物医院"; Page="https://data.tainan.gov.tw/DataSet/Detail/bf20056d-d3fb-48ca-afc1-927790191046"; Out="raw\animal-hospital\tainan.csv" },
    @{ Name="桃园卫生所"; Page="https://data.gov.tw/dataset/46235"; Out="raw\health-center\taoyuan.csv" },
    @{ Name="台南卫生所"; Page="https://data.tainan.gov.tw/DataSet/Detail/55e2c454-87c7-44cf-b181-3460cf13171d"; Out="raw\health-center\tainan.csv" },
    @{ Name="桃园捐血点"; Page="https://opendata.tycg.gov.tw/datalist/8ace9245-d02f-42f4-90cf-b3dea948c1e4"; Out="raw\blood-donation\taoyuan.csv" }
)

Write-Host "`n=== ② 尝试自动解析其他数据集 ===" -ForegroundColor Cyan
foreach ($t in $targets) {
    Write-Host "`n--- $($t.Name) ---" -ForegroundColor Yellow
    $csvUrl = Resolve-CsvLink -PageUrl $t.Page
    if ($csvUrl) {
        try {
            $fullUrl = if ($csvUrl -match '^https?://') { $csvUrl } else { ([System.Uri]::new([System.Uri]::new($t.Page), $csvUrl)).AbsoluteUri }
            Invoke-WebRequest -Uri $fullUrl -OutFile "$base\$($t.Out)" -UseBasicParsing -TimeoutSec 60
            $size = [math]::Round((Get-Item "$base\$($t.Out)").Length / 1KB, 1)
            Write-Host "  ✅ 已下载: $($t.Out) ($size KB)" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️ 下载失败，请手动: $($t.Page)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠️ 未解析到 CSV 直链，请手动打开: $($t.Page)" -ForegroundColor Yellow
    }
}

Write-Host "`n=== 下载结果 ===" -ForegroundColor Cyan
foreach ($c in $cats) {
    $files = Get-ChildItem "$base\raw\$c" -Filter *.csv -ErrorAction SilentlyContinue
    if ($files) {
        $files | ForEach-Object { "  {0,-30} {1,8} KB" -f $_.FullName.Replace($base,''), [math]::Round($_.Length/1KB,1) }
    } else { "  $c : 无 CSV" }
}