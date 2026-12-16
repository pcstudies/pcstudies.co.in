---
name: pcstudies-publisher
description: >-
  Creates, validates, and publishes new daily educational articles and programming
  tutorials to the PCStudies website, updating data/content.json and sitemap.xml.
  Use when asked to create daily content, add a tutorial/article, or upload/publish
  new study material to PCStudies.
---

# PCStudies Daily Content Publisher

Follow this runbook whenever creating and publishing new content for the **PCStudies** website (`c:\Users\chity\OneDrive\Desktop\pcstudies website`).

## Publishing Workflow

1. **Inspect Existing Content (Avoid Duplicates)**
   - Read `data/content.json` to see all previously published article `id`s, titles, categories, and `lastUpdated` date.
   - Rotate topics fairly across the three PCStudies pillars:
     1. `programming` (Python, JavaScript, HTML/CSS, C, Java, SQL, Data Structures, Algorithms)
     2. `school` (Classes 6â€“12 Mathematics, Physics, Chemistry, Biology, Board Revision)
     3. `competitive` (TSPSC, APPSC, UPSC, SSC, Banking â€” Polity, History, Geography, Economy, Aptitude, Current Affairs)

2. **Author a Full-Length AdSense-Friendly HTML Article**
   - Pick a clean kebab-case slug, e.g. `articles/<slug>.html`.
   - Use an existing file such as `articles/python-basics-for-beginners.html` as the structural template:
     - `<title><Article Title> | PCStudies</title>` and accurate `<meta name="description">`.
     - Shared `<header class="site-header">` with `../` relative links to root pages (`../index.html`, `../programming.html`, etc.).
     - `<main id="main-content" class="article-shell">` containing:
       - Breadcrumb navigation (`Home / Category / Topic`)
       - `.article-header` with `.badge` (`badge-programming`, `badge-school`, or `badge-competitive`), `<h1>`, and `.article-byline` with today's date (`YYYY-MM-DD`) and reading time.
       - `.toc-box` Table of Contents linking to section `id`s.
       - `.article-body` with 3â€“5 well-structured sections, tables or `.code-block` snippets (with Copy button and escaped `&lt;` / `&gt;` / `&amp;`), one `.ad-slot--in-article` container between middle sections, a `.callout-box` key takeaway, and 2â€“3 practice exercises or MCQs with answers.
       - `<aside>` with related links and `.ad-slot--sidebar`.
     - Shared `<footer class="site-footer">` and `<script src="../script.js"></script>`.

3. **Register in `data/content.json` & `sitemap.xml`**
   - Prepend the new entry to the `articles` array in `data/content.json` (newest first!) and update `"lastUpdated"` to today's `YYYY-MM-DD`.
   - Add `<url><loc>https://pcstudies.co.in/articles/<slug>.html</loc><lastmod>YYYY-MM-DD</lastmod><priority>0.8</priority></url>` to `sitemap.xml`.

4. **Verify Site Integrity**
   - Run the verification script:
     `powershell -ExecutionPolicy Bypass -File ".agents/skills/pcstudies-publisher/scripts/verify-site.ps1"`
   - Confirm exit code `0` with zero broken links or malformed JSON.
   - If a Git remote is configured and the user requested auto-push, commit and push changes; otherwise leave the updated static site ready for deployment.

