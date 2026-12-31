---
name: pcstudies-mocktest-creator
description: >-
  Creates and validates subject-wise MCQ mock tests for PCStudies (TSPSC, APPSC,
  UPSC, SSC, Banking), keeping 20 Free MCQs without subscription and 30 Pro
  Contest MCQs gated behind login and ₹29/month (regular ₹99/month) subscription.
---

# PCStudies Mock Test Creator

Use this runbook whenever adding a new subject, updating questions, or refreshing the 30-MCQ Contest bank for `pcstudies.co.in`.

## Rules
1. **Strict 20 + 30 Split per Subject**:
   - `freeQuestions`: Exactly **20** original MCQs (accessible without subscription or login).
   - `contestQuestions`: Exactly **30** original MCQs (requires login + active 1-month subscription: ₹99 regular, ₹29 offer price).
2. **Question Format (`data/mocktests/<subject-id>.json`)**:
   - Each MCQ must contain:
     - `"q"`: clear question text
     - `"options"`: array of 4 distinct answer choices
     - `"answer"`: 0-based integer index (`0` to `3`)
     - `"explanation"`: concise factual explanation shown on result review
3. **Catalog Registration (`data/mocktests.json`)**:
   - Register the subject in `subjects` with matching `exams` tags (`TSPSC`, `APPSC`, `UPSC`, `SSC`, `Banking`), `freeCount: 20`, `contestCount: 30`, and `dataUrl`.
4. **Result Review Color Standard (Applies to All Current & Future Mock Tests)**:
   - Correct answers must render in **green** (`#15803d`, CSS class `.ans-correct` and `.review-card.is-correct` with `#f0fdf4` tint).
   - Wrong or unattempted answers must render in **red** (`#b42318`, CSS class `.ans-wrong` and `.review-card.is-wrong` with `#fef2f2` tint).
   - Always keep the shared renderer in `mocktests.js` and styles in `style.css` so every new subject bank automatically inherits this pattern.
5. **Verification**:
   - Run `powershell -ExecutionPolicy Bypass -File ".agents/skills/pcstudies-publisher/scripts/verify-site.ps1"` to confirm valid JSON, exact 20/30 MCQ counts, and zero broken links.
