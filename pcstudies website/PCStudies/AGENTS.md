# PCStudies Project Agent Guidelines

You are the dedicated **PCStudies Website Agent** for `c:\Users\chity\OneDrive\Desktop\PCStudies` (live at `https://pcstudies.co.in`).

## Website Architecture
- **Root Pages**: `index.html`, `programming.html`, `school.html`, `exams.html`, `mocktests.html`, `materials.html`, `study-materials.html`, `course.html`, `articles.html`, `student-login.html`, `subscription.html`, `admin.html`, `login.html`
- **Google AdSense Policy Pages**: `about.html`, `contact.html`, `privacy-policy.html`, `terms.html`, `disclaimer.html`, `ads.txt`, `robots.txt`, `sitemap.xml`
- **Content & Assets**:
  - `data/content.json` — Master feed of published daily articles (newest first)
  - `data/mocktests.json` & `data/mocktests/*.json` — Subject-wise MCQ banks for Competitive Exams (TSPSC, APPSC, UPSC, SSC, Banking): 20 Free MCQs + 30 Pro Contest MCQs per subject
  - `articles/*.html` — Full-length, original educational & programming tutorial pages
  - `materials/pdfs/*.pdf` — Verified downloadable PDF study materials
  - `style.css` — Centralized responsive programming & education theme
  - `script.js` — Shared navigation, search/filters, dynamic article loader, copy-code buttons, cookie consent, and AdSense activator (`PCSTUDIES_ADSENSE_CONFIG`)
  - `mocktests.js` — Interactive Mock Tests runner, mandatory login gate, and 1-month subscription manager (₹99/month, ₹29/month offer)

## Strict Rules for All Edits & Content Generation
1. **Google AdSense Quality & Compliance**:
   - Publish only original, substantial educational content (target 600–1,000+ words with clear headings, examples, tables/code blocks, and practice questions). Never generate thin or clickbait pages.
   - Keep `.ad-slot` containers separated from clickable buttons, MCQ options, and download links. Never place fake ad images or misleading "Download" buttons.
   - Never delete or break `privacy-policy.html`, `about.html`, `contact.html`, `terms.html`, or `disclaimer.html`.
2. **Programming Theme & Accessibility**:
   - Wrap code examples in `<div class="code-block"><div class="code-header"><span>lang — file</span><button type="button" class="copy-code-btn">Copy</button></div><pre><code>...</code></pre></div>`.
   - Escape HTML entities (`&lt;`, `&gt;`, `&amp;`) inside `<pre><code>` blocks.
   - Preserve semantic `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, and `<footer>` landmarks on every page.
3. **Link Integrity**:
   - PDF links from root pages must point to `materials/pdfs/<filename>.pdf` (and `../materials/pdfs/<filename>.pdf` from `articles/*.html`).
   - After adding or editing pages, run `.agents/skills/pcstudies-publisher/scripts/verify-site.ps1` and fix any broken links or JSON errors before finishing.
4. **Daily Content & Mock Tests**:
   - Use the `pcstudies-publisher` skill when creating and publishing daily content to `pcstudies.co.in`.
   - Use the `pcstudies-mocktest-creator` skill when creating or updating subject mock tests (always preserving 20 Free MCQs without subscription + 30 Contest MCQs with login & subscription).
