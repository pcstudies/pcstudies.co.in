param(
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..")).Path
)

$ErrorActionPreference = "Stop"
$errors = New-Object System.Collections.Generic.List[string]

Write-Host "Verifying PCStudies website at: $Root"

# 1. Validate data/content.json
$contentJsonPath = Join-Path $Root "data\content.json"
if (-not (Test-Path $contentJsonPath)) {
    $errors.Add("Missing data/content.json")
} else {
    try {
        $content = Get-Content $contentJsonPath -Raw | ConvertFrom-Json
        if (-not $content.articles -or $content.articles.Count -eq 0) {
            $errors.Add("data/content.json has no articles")
        } else {
            foreach ($art in $content.articles) {
                $targetPath = Join-Path $Root ($art.url -replace '/', '\')
                if (-not (Test-Path $targetPath)) {
                    $errors.Add("content.json broken article url: $($art.url)")
                }
            }
            Write-Host "Validated $($content.articles.Count) entries in data/content.json."
        }
    } catch {
        $errors.Add("Invalid JSON in data/content.json: $($_.Exception.Message)")
    }
}

# 2. Validate sitemap.xml XML syntax
$sitemapPath = Join-Path $Root "sitemap.xml"
if (-not (Test-Path $sitemapPath)) {
    $errors.Add("Missing sitemap.xml")
} else {
    try {
        [xml]$xml = Get-Content $sitemapPath -Raw
        Write-Host "Validated sitemap.xml ($($xml.urlset.url.Count) URLs)."
    } catch {
        $errors.Add("Invalid XML in sitemap.xml: $($_.Exception.Message)")
    }
}

# 2b. Validate data/mocktests.json & subject MCQ banks
$mockIndexPath = Join-Path $Root "data\mocktests.json"
if (Test-Path $mockIndexPath) {
    try {
        $mockIndex = Get-Content $mockIndexPath -Raw | ConvertFrom-Json
        foreach ($subj in $mockIndex.subjects) {
            $bankPath = Join-Path $Root ($subj.dataUrl -replace '/', '\')
            if (-not (Test-Path $bankPath)) {
                $errors.Add("Missing mocktest bank: $($subj.dataUrl)")
                continue
            }
            $bank = Get-Content $bankPath -Raw | ConvertFrom-Json
            if ($bank.freeQuestions.Count -ne $subj.freeCount) {
                $errors.Add("$($subj.id): expected $($subj.freeCount) freeQuestions, found $($bank.freeQuestions.Count)")
            }
            if ($bank.contestQuestions.Count -ne $subj.contestCount) {
                $errors.Add("$($subj.id): expected $($subj.contestCount) contestQuestions, found $($bank.contestQuestions.Count)")
            }
            foreach ($q in @($bank.freeQuestions) + @($bank.contestQuestions)) {
                if ($q.options.Count -ne 4 -or $q.answer -lt 0 -or $q.answer -gt 3) {
                    $errors.Add("$($subj.id): invalid MCQ options/answer for '$($q.q)'")
                }
            }
        }
        Write-Host "Validated $($mockIndex.subjects.Count) subject mocktest banks in data/mocktests.json."
    } catch {
        $errors.Add("Invalid JSON in mocktests: $($_.Exception.Message)")
    }
}

# 3. Validate all local href/src references in HTML files
$htmlFiles = Get-ChildItem -Path $Root -Filter *.html -Recurse
$attrRegex = '(?:href|src)\s*=\s*"([^"]+)"'

foreach ($file in $htmlFiles) {
    $raw = Get-Content $file.FullName -Raw
    $matches = [regex]::Matches($raw, $attrRegex)
    foreach ($m in $matches) {
        $ref = $m.Groups[1].Value
        if ($ref -match '^(https?:|mailto:|tel:|#|javascript:)') { continue }
        $cleanRef = ($ref -split '\?')[0] -split '#' | Select-Object -First 1
        if ([string]::IsNullOrWhiteSpace($cleanRef)) { continue }
        $resolved = Join-Path $file.DirectoryName ($cleanRef -replace '/', '\')
        if (-not (Test-Path $resolved)) {
            $relFile = $file.FullName.Substring($Root.Length).TrimStart('\')
            $errors.Add("Broken link in ${relFile}: $ref")
        }
    }
}

Write-Host "Checked $($htmlFiles.Count) HTML files."

if ($errors.Count -gt 0) {
    Write-Host "`nVerification FAILED with $($errors.Count) error(s):" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "`nVerification PASSED: Zero errors found." -ForegroundColor Green
exit 0
