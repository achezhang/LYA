# 本地预览 LYA 站点（与 GitHub Pages 同一套模板/样式）
# 用法：右键「使用 PowerShell 运行」，或在终端执行  powershell -ExecutionPolicy Bypass -File .\preview.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

# 1) 找 Jekyll（RubyInstaller 的 PATH 可能当前终端没生效，这里直接兜底）
$candidates = @(
    (Join-Path $env:USERPROFILE 'scoop\shims\jekyll.cmd'),
    'C:\Ruby34-x64\bin\jekyll.bat',
    'C:\Ruby33-x64\bin\jekyll.bat',
    'C:\Ruby32-x64\bin\jekyll.bat'
)
$jekyll = $null
foreach ($c in $candidates) {
    if (Test-Path -LiteralPath $c) { $jekyll = $c; break }
}
if (-not $jekyll) {
    $cmd = Get-Command jekyll -ErrorAction SilentlyContinue
    if ($cmd) { $jekyll = $cmd.Source }
}
if (-not $jekyll) {
    Write-Host '未找到 Jekyll。请先安装 Ruby（winget install RubyInstallerTeam.RubyWithDevKit.3.3），再执行：' -ForegroundColor Yellow
    Write-Host '  gem install jekyll webrick --no-document'
    exit 1
}

# 2) Ruby 的 bin 目录要进 PATH，否则 jekyll 找不到 ruby
$rubyBin = Split-Path -Parent $jekyll
if ($env:Path -notlike "*$rubyBin*") { $env:Path = "$rubyBin;$env:Path" }

Write-Host ''
Write-Host "  LYA 本地预览  →  http://localhost:4000/LYA/" -ForegroundColor Green
Write-Host '  改完文件浏览器会自动刷新；按 Ctrl + C 停止。' -ForegroundColor DarkGray
Write-Host ''

& $jekyll serve --host 127.0.0.1 --port 4000 --livereload --open-url
