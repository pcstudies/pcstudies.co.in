param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^ca-pub-\d{10,20}$')]
    [string]$PublisherId,

    [string]$Domain = "",
    [string]$LeaderboardSlot = "",
    [string]$InArticleSlot = "",
    [string]$SidebarSlot = "",
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path
)

$ErrorActionPreference = "Stop"
$pubNumeric = $PublisherId -replace '^ca-', ''

# 1. Update ads.txt
$adsTxtPath = Join-Path $Root "ads.txt"
Set-Content -Path $adsTxtPath -Value "google.com, $pubNumeric, DIRECT, f08c47fec0942fa0" -Encoding UTF8
Write-Host "Updated ads.txt with $pubNumeric"

# 2. Update PCSTUDIES_ADSENSE_CONFIG in script.js
$scriptJsPath = Join-Path $Root "script.js"
$jsRaw = Get-Content $scriptJsPath -Raw
$jsRaw = [regex]::Replace($jsRaw, 'client:\s*"[^"]*"', "client: `"$PublisherId`"")
$jsRaw = [regex]::Replace($jsRaw, 'leaderboard:\s*"[^"]*"', "leaderboard: `"$LeaderboardSlot`"")
$jsRaw = [regex]::Replace($jsRaw, 'inArticle:\s*"[^"]*"', "inArticle: `"$InArticleSlot`"")
$jsRaw = [regex]::Replace($jsRaw, 'sidebar:\s*"[^"]*"', "sidebar: `"$SidebarSlot`"")
Set-Content -Path $scriptJsPath -Value $jsRaw -Encoding UTF8
Write-Host "Updated script.js AdSense config."

# 3. Inject AdSense verification <meta> and <script> into <head> of public HTML pages
$excluded = @("admin.html", "login.html")
$htmlFiles = Get-ChildItem -Path $Root -Filter *.html -Recurse | Where-Object {
    $excluded -notcontains $_.Name
}

$metaTag = "    <meta name=`"google-adsense-account`" content=`"$PublisherId`">"
$scriptTag = "    <script async src=`"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=$PublisherId`" crossorigin=`"anonymous`"></script>"

foreach ($file in $htmlFiles) {
    $content = Get-Content $file.FullName -Raw
    # Remove any previous AdSense meta/script tags before reinserting cleanly
    $content = [regex]::Replace($content, '(?m)^\s*<meta name="google-adsense-account"[^>]*>\r?\n?', '')
    $content = [regex]::Replace($content, '(?m)^\s*<script async src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js[^>]*></script>\r?\n?', '')

    if ($content -match '</head>') {
        $replacement = "$metaTag`r`n$scriptTag`r`n</head>"
        $content = $content -replace '</head>', $replacement
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8
    }
}
Write-Host "Injected AdSense verification tags into $($htmlFiles.Count) public HTML pages."

# 4. Optional Domain update across sitemap.xml, robots.txt, study-materials.html, index.html
if (-not [string]::IsNullOrWhiteSpace($Domain)) {
    $cleanDomain = $Domain.TrimEnd('/')
    @("sitemap.xml", "robots.txt", "study-materials.html", "index.html") | ForEach-Object {
        $p = Join-Path $Root $_
        if (Test-Path $p) {
            $raw = Get-Content $p -Raw
            $updated = $raw -replace 'https://pcstudies\.in', $cleanDomain
            Set-Content -Path $p -Value $updated -Encoding UTF8
        }
    }
    Write-Host "Updated canonical/sitemap URLs to $cleanDomain."
}

# 5. Run full site verification
& (Join-Path $PSScriptRoot "verify-site.ps1") -Root $Root

