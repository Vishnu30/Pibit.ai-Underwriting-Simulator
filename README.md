
# Pibit.ai – AI Underwriting Workflow Simulator (Concept)

This is a **single-folder, fully static concept product** designed as a portfolio piece / cold outreach asset
for the **Product Manager – Platform** role at Pibit.ai.

It showcases how a Platform PM might think about:

- Underwriting workflows
- Data quality & enrichment
- AI risk scoring + confidence
- Rules & governance
- Latency and scale
- Simple, explainable summaries for underwriters and stakeholders

## What the simulator does

- Provides **pre-populated scenarios**:
  - Clean Motor – Salaried
  - SME – Messy Docs
  - Health – Claim Heavy
  - Personal Loan – Thin File

- Lets the user **tweak inputs**:
  - Line of business (motor, health, SME, loan)
  - Data sources available (PAN, bank, GST, salary slips, medical, driving, previous claims)
  - Document quality (clean, semi-structured, noisy)
  - Risk signals (income instability, multiple claims, thin file, etc.)

- Computes and displays a full **workflow timeline**:
  1. Document ingestion – quality, parsing time, OCR/parse quality
  2. Data enrichment – coverage, enrichment score, enrichment latency
  3. AI risk scoring – model risk score, confidence, and key drivers
  4. Rules & governance – triggered rules, severity, guidance
  5. Final decision – approve / manual review / reject, and total latency

- Shows a **platform summary**:
  - Readiness for real-time use
  - Explanation of why the decision makes sense
  - Data coverage & quality commentary
  - AI explainability viewpoint

All of this is implemented with **vanilla HTML + CSS + JS** and runs entirely in the browser.

## Files

- `index.html` – Layout and structure
- `style.css` – Pibit-inspired dark AI / fintech theme
- `script.js` – Scenario logic, scoring, and rendering
- `README.md` – This file

## How to run locally

Just open `index.html` in any modern browser.

## How to deploy on GitHub Pages

1. Create a new public GitHub repository.
2. Upload all four files to the **root** of the repository.
3. Go to **Settings → Pages**.
4. Under "Source", select the main branch and `/ (root)`.
5. Save. GitHub will give you a live URL.

You can then share that URL with Pibit.ai and reference it in your cold outreach email as:

> “I built a small AI Underwriting Workflow Simulator to demonstrate how I think about Pibit’s platform: workflows, data quality, AI scoring, rules, and decisioning.” 
