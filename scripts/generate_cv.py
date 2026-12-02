#!/usr/bin/env python3
"""
Deterministic generator for both:
  - public/assets/MD_Ibtashamur_Rahman_CV.pdf (via headless Chromium print-to-pdf)
  - public/assets/MD_Ibtashamur_Rahman_CV.docx (valid OOXML Word document)

Keeps header contact details from the owner's prior CV strictly inside
the generated CV artifacts while syncing every updated project, research study,
role, award, and certificate from the portfolio.
"""

from __future__ import annotations

import html
import os
import subprocess
import tempfile
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_ASSETS = ROOT / "public" / "assets"
PDF_OUT = PUBLIC_ASSETS / "MD_Ibtashamur_Rahman_CV.pdf"
DOCX_OUT = PUBLIC_ASSETS / "MD_Ibtashamur_Rahman_CV.docx"
CHROME_BIN = "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell"

CV_DATA = {
    "name": "MD Ibtashamur Rahman",
    "headline": "Industrial & Production Engineering Undergraduate at SUST · Session 2024–25 (2nd Year, 1st Semester)",
    "contact_items": [
        ("+880 1970 751 231", None),
        ("ibtarahman@gmail.com", "mailto:ibtarahman@gmail.com"),
        ("linkedin.com/in/md-ibtashamur-rahman-56951029a", "https://www.linkedin.com/in/md-ibtashamur-rahman-56951029a"),
        ("github.com/Ibtasham", "https://github.com/Ibtasham"),
    ],
    "addresses": "Present: Shahporan Hall, Akhalia, Sylhet, Bangladesh  |  Permanent: Begumganj, Noakhali, Bangladesh",
    "summary": (
        "Second-year Industrial & Production Engineering (IPE) undergraduate at Shahjalal University of Science and "
        "Technology (SUST) working across smart manufacturing systems, operations research, applied machine learning, "
        "and student leadership. Pairs a triple GPA 5.00 academic background (Government of Bangladesh Talent Pool "
        "Scholarship; Notre Dame College Perfect Attendance) with open-source TypeScript, React, Three.js, and Python "
        "engineering tools (FactoryMind, ForgeMind AI, TikaTrack), three unpublished benchmark studies, and campus "
        "ambassador representation including Huawei Bangladesh and executive committee governance."
    ),
    "education": [
        {
            "title": "Shahjalal University of Science & Technology (SUST) — B.Sc. in Industrial & Production Engineering",
            "period": "2024 – Present",
            "subtitle": "2nd Year, 1st Semester · Session 2024–25",
            "location": "Sylhet, Bangladesh",
            "bullets": [
                "Focus areas: Operations Research, Industry 4.0 & Smart Manufacturing, Quality Control (SPC), Discrete-Event Simulation, Engineering Drawing & Graphics, and Workshop Machinery.",
                "Completed IQAC, SUST training on \"Transforming Higher Education: Drivers and Challenges of OBE Curriculum\" (24 Feb 2026).",
            ],
        },
        {
            "title": "Notre Dame College, Dhaka — Higher Secondary Certificate (HSC), Science",
            "period": "Completed 2024",
            "subtitle": "GPA 5.00 / 5.00",
            "location": "Dhaka, Bangladesh",
            "bullets": [
                "Awarded Perfect Attendance Certificate (#12404016, 30 May 2024) for completing the two-year HSC program with zero absences.",
                "1st Place in IT Olympiad & Certificate of Excellence as Event Volunteer at iNIT 3.0; Group Representative, Notre Dame English Club; member of Science, Math, and IT Clubs.",
            ],
        },
        {
            "title": "Nasirabad Govt. High School — Secondary School Certificate (SSC), Science",
            "period": "Completed 2022",
            "subtitle": "GPA 5.00 / 5.00",
            "location": "Chattogram, Bangladesh",
            "bullets": [],
        },
        {
            "title": "Nasirabad Govt. High School — Junior School Certificate (JSC), General Studies",
            "period": "Completed 2019",
            "subtitle": "GPA 5.00 / 5.00 · Government of Bangladesh Talent Pool Scholarship",
            "location": "Chattogram, Bangladesh",
            "bullets": [],
        },
    ],
    "projects": [
        {
            "title": "FactoryMind — Browser-Based Inventory & Production Engineering Workbench",
            "subtitle": "Active Prototype · Open-Source",
            "links": [
                ("Live Workbench", "https://ibtasham.github.io/FactoryMind/"),
                ("GitHub Source", "https://github.com/Ibtasham/FactoryMind"),
            ],
            "bullets": [
                "Sole author of a 20+ route browser IPE suite implementing pure TypeScript solvers for Wilson EOQ/EPQ, quantity discounts, OLS-detrended ROP, and ABC/Pareto inventory analysis.",
                "Built 12-model rolling-origin forecast cross-validation, multi-level MRP explosion, 5 assembly line-balancing heuristics (RPW, LCR, Kilbridge-Wester, COMSOAL, Exact Branch & Bound), and Shewhart/EWMA/CUSUM SPC charts.",
                "Added binary-heap discrete-event simulation (OEE, MTBF/MTTR, Little's Law), Monte Carlo (Q, R) & M/M/c queueing, a Three.js 3D plant twin, jsPDF exports, and 12 automated tests (illustrative 17-SKU seed catalog).",
            ],
            "stack": "React 19, TypeScript, Vite 8, Tailwind CSS v4, Three.js, jsPDF",
        },
        {
            "title": "ForgeMind AI — Uncertainty-Aware Predictive Maintenance Workbench",
            "subtitle": "Active Prototype · MIT License",
            "links": [
                ("Live Workbench", "https://forge-mind-ai-wheat.vercel.app/?subset=FD002&model=gradient_boosting"),
                ("GitHub Source", "https://github.com/ibta10/ForgeMind-Ai"),
            ],
            "bullets": [
                "Developed a 10-module prognostics and maintenance simulation workbench with 3 guided investigation scenarios across deterministic C-MAPSS-shaped cohorts (FD001–FD004, engine-disjoint splits).",
                "Implemented 12-iteration fit-only k-means regime normalization and 4 TypeScript RUL surrogates (Ridge OLS, Quantile RF, 28-stage HistGBDT, Causal Seq ELM w=30) with split conformal RUL-binned prediction intervals.",
                "Built a 5-policy episode cost replay engine with 350-resample bootstrap 95% CIs, rotatable D3 3D cost surfaces, 3-page jsPDF reports, and 32 engine tests (separating synthetic simulation from offline research).",
            ],
            "stack": "React 19, TypeScript, Vite 8, Tailwind CSS v4, D3.js v7, Split Conformal Quantiles, jsPDF",
        },
        {
            "title": "TikaTrack (v12.0.0) — Bilingual (EN/বাংলা) Lifespan Immunization PWA",
            "subtitle": "Active Prototype · Offline-First PWA",
            "links": [
                ("Live PWA", "https://ibtasham.github.io/TikaTrack/"),
                ("GitHub Source", "https://github.com/Ibtasham/TikaTrack"),
            ],
            "bullets": [
                "Built a bilingual (English & বাংলা) offline-first React 19 PWA covering 90 vaccines and 196 doses across 16 life stages (DGHS EPI schedule through 65+ seniors) with a PBKDF2-SHA256 local vault.",
                "Integrated 175 Bangladesh vaccination centres across all 64 districts & 8 divisions, Recharts WHO child growth & BMI-for-age charts, and offline bilingual BM25 retrieval guidance.",
                "Engineered dual cryptographic QR health passports (HMAC & Web Crypto ECDSA P-256) with jsQR scanning, a Three.js WHO PQS cold-chain simulator, and 46 Vitest test suites.",
            ],
            "stack": "React 19, TypeScript, React Router v7, Tailwind CSS v4, Recharts, Three.js, Web Crypto, Vitest",
        },
    ],
    "research": [
        {
            "title": "Machine Learning for Remaining Useful Life Prediction of Turbofan Engines: A Lightweight, Explainable, and Cross-Dataset Generalization Study",
            "status": "Unpublished Manuscript",
            "meta": "Predictive Maintenance & Explainable AI  |  Benchmarks: NASA C-MAPSS FD001 & FD003",
            "summary": (
                "Evaluates Random Forest, XGBoost, and LSTM baselines under a shared protocol, applies SHAP sensor attribution to "
                "test compact reduced-sensor retraining, and examines cross-dataset fault-mode transfer and pooled training."
            ),
        },
        {
            "title": "Does Uncertainty-Aware Prognostics Actually Reduce Maintenance Cost Under Operating-Condition Shift? A Decision-Theoretic Evaluation Framework with Cross-Domain Evidence",
            "status": "Unpublished Manuscript",
            "meta": "Prognostics, Uncertainty Quantification & Decision Science  |  Benchmarks: NASA C-MAPSS & FEMTO/PRONOSTIA",
            "summary": (
                "Frames single-unit replacement through a cost-sensitive rule inside the closed-loop DAPE framework, evaluating "
                "trigger-relevant calibration metrics (ETCE, tail-Brier) and Decision-Relevant Conformal (DRC) recalibration under operating shift."
            ),
        },
        {
            "title": "Beyond Forecast Accuracy: Decision-Centric Evaluation of Demand Forecasting for Inventory Replenishment under Intermittent and Shifting Retail Demand",
            "status": "Unpublished Manuscript",
            "meta": "Operations Research & Inventory Control  |  Benchmark: M5 Retail Dataset (Stratified Series)",
            "summary": (
                "Pairs nine point forecasters, trained LightGBM quantile forecasting, and empirical-interval policies inside a "
                "single-echelon periodic-review lost-sales simulation using dedicated validation/test splits and margin-based inventory costs."
            ),
        },
    ],
    "executive_roles": [
        ("Assistant Organizing Secretary — SUST Science Arena (21st Executive Committee)", "Oct 2026 – Present", "Elected committee member supporting science outreach logistics and event coordination."),
        ("Organizing Executive — Graduate Development Network (GDN-SUST, 11th EC)", "Sep 2026 – Present", "Inducted at AGM (26 Sep 2026, SUST Mini Auditorium); supporting Organizing Week recruitment and grooming workshops."),
        ("Assistant Organizing Secretary — Noakhali Association, SUST (3rd EC)", "Aug 2026 – Present", "Promoted from 2nd EC Member; co-organized joint Freshers' Reception (2025–26 Session) at SUST Auditorium."),
        ("Assistant Office Secretary — Engineer's Association, SUST", "Current Term", "Handling office administration, notices, and internal coordination across engineering student cohorts."),
        ("IPE Department Representative — Notre Dame College Association, SUST", "Current Term", "Serving as departmental liaison; helped organize Freshers' Welcome & Alumni Meet–2026 at SUST."),
        ("Executive Committee Member — Noakhali Association, SUST (2nd EC)", "Former Term", "Supported regional community events and student logistics prior to 3rd EC election."),
        ("Group Representative — Notre Dame English Club, Dhaka", "Feb 2023 – Nov 2023", "Acted as communication bridge between assigned member groups and club organizing committee."),
    ],
    "outreach_roles": [
        "Official Campus Ambassador, Huawei Bangladesh — SUST IPE (2026 – Present) · huaweibd.com",
        "Campus Lead, Linked Community Bangladesh (Nov 2026 – Present)",
        "Campus Ambassador, CaraLox — SUST Representation (2026 – Present)",
        "Campus Ambassador, MyTravaly Bangladesh — SUST Sylhet IPE (2026 – Present)",
        "Campus Director, Elevetr AI (Aug 2026 – Present)",
        "Campus Associate (Executive Member), ILC Season 02 (Sep 2026 – Present)",
        "Campus Ambassador, STechNest (Sep 2026 – Present)",
        "Campus Ambassador, Macron Worldwide (Oct 2026 – Present)",
        "Campus Ambassador, Think Lab Academy / PSTU (Aug 2026 – Present)",
        "Campus Secretary, BEDC Alliance (2026 – Present)",
        "Campus Ambassador (200+ Community Built), Data Solution-360 Ltd / P2E UNBOUND (Aug – Nov 2026)",
        "Top 3 Candidate (Whole SUST), Unilever Sparks Campus Ambassador Program (2026)",
        "Round-02 Video Candidate (\"Bold Moments\"), The FOGG Squad — FOGG × SUST (2026)",
        "Campus Ambassador, CreateX 2.0 — The Trailblazers & BUBT TAFE (Certificate of Appreciation, 2026)",
        "Campus Ambassador, Research Odyssey 2.0 — AUSTRPC (Certificate of Achievement, Aug 2026)",
        "Campus Ambassador, Beyond Degrees — FERY (Jul – Oct 2026) · Devthon 7.0 — BUP DLC (Aug – Oct 2026)",
        "Campus Ambassador, Let's Start Bangladesh (Jul – Aug 2026) · Social Media Marketing Intern Offer, IMUN Batch-OL (Oct 2026)",
    ],
    "events_volunteering": [
        "Organizer — Freshers' Reception (2025–26 Session) — Noakhali & Laxmipur Associations, SUST Auditorium (23 Aug 2026)",
        "Organizer — Freshers' Welcome & Alumni Meet–2026 (Notre Dame College Association, SUST) & Iftar Mahfil / Junior Orientation (IPE Association, SUST)",
        "Volunteer — Ziaur Rahman Foundation & PRAN Program (\"ভবিষ্যৎ বিজ্ঞানীর খোঁজে\", Central Auditorium, SUST · 14 Nov 2026)",
        "Sector Volunteer (from SUST) — Institution of Engineers, Bangladesh (IEB) Election, Sylhet Centre & Habiganj Sub-Centre (11 Nov 2026)",
        "Event Volunteer — iNIT 3.0 (Notre Dame IT Club, Notre Dame College, Dhaka · Mar 2024; Certificate of Excellence)",
    ],
    "awards_certificates": [
        ("IT Olympiad — iNIT 3.0 (1st Place)", "Notre Dame IT Club · 2024"),
        ("Triple GPA 5.00 & Govt. Talent Pool Scholarship", "Education Boards & Govt. of Bangladesh · 2019, 2022, 2024"),
        ("Speak Up 2026 — 4th Overall Finalist (1st in 2024–25 Session)", "SUST Speakers Club (SUSC) · 18 Sep 2026"),
        ("Unilever Sparks Campus Ambassador Program — Top 3 (Whole SUST)", "Unilever Bangladesh / SUST Selection · 2026"),
        ("Innovesta 3.0 — Top 10 Finalist (Team The Unbound)", "GDN-SUST · Sep 2026"),
        ("Case Quest 2.0 — Finalist", "IPE Association, SUST · 2026"),
        ("ShowCase 1.0 National Case Competition — Semi-Finalist", "AIBA Sylhet · ACCA & Marico BD · 2026"),
        ("Perfect Attendance Certificate (#12404016)", "Notre Dame College, Dhaka · 30 May 2024"),
        ("OBE Curriculum Transformation Training Certificate", "IQAC, SUST Sylhet · 24 Feb 2026"),
        ("CreateX 2.0 Appreciation & Research Odyssey 2.0 Achievement", "The Trailblazers / BUBT TAFE (2026) & AUSTRPC (Aug 2026)"),
    ],
    "capabilities": [
        ("Industrial & Operations Engineering", "Operations Research (OR-Tools MIP, GA, SA), Inventory Control (EOQ/EPQ/ROP), Multi-Level MRP, 5-Solver Line Balancing, Statistical Process Control (Shewhart/EWMA/CUSUM), Binary-Heap DES, Queueing Theory, Engineering Drawing & Graphics, Basic Workshop Machinery."),
        ("Software, Web & Analytical Engineering", "TypeScript, React 19, Vite 8, Python, Three.js WebGL, D3.js (2D & 3D), Recharts, Tailwind CSS v4, Web Crypto (ECDSA P-256 / HMAC), Offline PWAs (Service Workers, BM25 RAG), jsPDF, Git & Automated Testing (tsx / Vitest)."),
        ("Machine Learning & Research Methods", "Remaining Useful Life Prognostics (Random Forest, XGBoost, HistGBDT, LSTM), SHAP Feature Attribution, Split Conformal Prediction, DAPE / ETCE / DRC Calibration, NASA C-MAPSS, FEMTO/PRONOSTIA & M5 Benchmarks, Technical Manuscript Writing."),
        ("Media, Productivity & Languages", "DaVinci Resolve (Cuts, Colour Grading, Basic VFX), GIMP Compositing, Microsoft Office (Excel, Word, PowerPoint), Extempore Public Speaking, Bengali (Native), English (Fluent)."),
    ],
}


def build_html_document() -> str:
    e = html.escape
    contact_parts = []
    for label, href in CV_DATA["contact_items"]:
        if href:
            contact_parts.append(f'<a href="{e(href)}">{e(label)}</a>')
        else:
            contact_parts.append(f"<span>{e(label)}</span>")
    contact_line = ' <span class="sep">|</span> '.join(contact_parts)

    edu_html = []
    for item in CV_DATA["education"]:
        bullets_html = (
            "<ul>" + "".join(f"<li>{e(b)}</li>" for b in item["bullets"]) + "</ul>"
            if item["bullets"]
            else ""
        )
        edu_html.append(
            f"""
            <div class="entry">
              <div class="row-top">
                <span class="entry-title">{e(item['title'])}</span>
                <span class="entry-date">{e(item['period'])}</span>
              </div>
              <div class="row-sub">
                <span>{e(item['subtitle'])}</span>
                <span>{e(item['location'])}</span>
              </div>
              {bullets_html}
            </div>
            """
        )

    proj_html = []
    for p in CV_DATA["projects"]:
        links_html = " · ".join(
            f'<a href="{e(href)}">{e(lbl)}</a>' for lbl, href in p["links"]
        )
        bullets_html = "<ul>" + "".join(f"<li>{e(b)}</li>" for b in p["bullets"]) + "</ul>"
        proj_html.append(
            f"""
            <div class="entry">
              <div class="row-top">
                <span class="entry-title">{e(p['title'])}</span>
                <span class="entry-date">{e(p['subtitle'])}</span>
              </div>
              {bullets_html}
              <p class="meta-line"><strong>Stack:</strong> {e(p['stack'])} &nbsp;|&nbsp; {links_html}</p>
            </div>
            """
        )

    res_html = []
    for r in CV_DATA["research"]:
        res_html.append(
            f"""
            <div class="entry">
              <div class="row-top">
                <span class="entry-title">{e(r['title'])}</span>
                <span class="entry-date">{e(r['status'])}</span>
              </div>
              <p class="meta-line">{e(r['meta'])}</p>
              <p class="desc">{e(r['summary'])}</p>
            </div>
            """
        )

    exec_html = []
    for role, period, note in CV_DATA["executive_roles"]:
        exec_html.append(
            f"""
            <div class="compact-row">
              <div class="row-top">
                <span class="entry-title">{e(role)}</span>
                <span class="entry-date">{e(period)}</span>
              </div>
              <p class="desc">{e(note)}</p>
            </div>
            """
        )

    outreach_html = "".join(
        f'<div class="two-col-item">• {e(item)}</div>' for item in CV_DATA["outreach_roles"]
    )
    events_html = "".join(f"<li>{e(ev)}</li>" for ev in CV_DATA["events_volunteering"])
    awards_html = "".join(
        f"""
        <div class="award-row">
          <span class="award-name">{e(title)}</span>
          <span class="award-org">{e(org)}</span>
        </div>
        """
        for title, org in CV_DATA["awards_certificates"]
    )
    cap_html = "".join(
        f'<p class="cap-row"><strong>{e(k)}:</strong> {e(v)}</p>'
        for k, v in CV_DATA["capabilities"]
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>MD Ibtashamur Rahman - Curriculum Vitae</title>
<style>
  @page {{
    size: A4;
    margin: 13mm 14mm 13mm 14mm;
  }}
  * {{
    box-sizing: border-box;
  }}
  body {{
    font-family: "Liberation Sans", "DejaVu Sans", Arial, Helvetica, sans-serif;
    color: #111827;
    font-size: 9.2pt;
    line-height: 1.38;
    margin: 0;
    padding: 0;
  }}
  a {{
    color: #1d4ed8;
    text-decoration: none;
  }}
  .header {{
    border-bottom: 2px solid #1e3a8a;
    padding-bottom: 7px;
    margin-bottom: 10px;
  }}
  .name {{
    font-size: 19pt;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #0f172a;
    margin: 0 0 2px 0;
  }}
  .headline {{
    font-size: 9.8pt;
    font-weight: 600;
    color: #1d4ed8;
    margin: 0 0 4px 0;
  }}
  .contact {{
    font-size: 8.5pt;
    color: #1f2937;
    margin: 0 0 2px 0;
  }}
  .address {{
    font-size: 8.3pt;
    color: #475569;
    margin: 0;
  }}
  .sep {{
    color: #94a3b8;
    margin: 0 3px;
  }}
  h2 {{
    font-size: 9.6pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #1e3a8a;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 2px;
    margin: 10px 0 6px 0;
    break-after: avoid;
    page-break-after: avoid;
  }}
  .summary {{
    margin: 0 0 4px 0;
    text-align: left;
    color: #1f2937;
  }}
  .entry, .compact-row, .award-row {{
    break-inside: avoid;
    page-break-inside: avoid;
    margin-bottom: 6px;
  }}
  .row-top {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }}
  .entry-title {{
    font-weight: 700;
    font-size: 9.3pt;
    color: #0f172a;
  }}
  .entry-date {{
    font-size: 8.3pt;
    color: #334155;
    white-space: nowrap;
    flex-shrink: 0;
    font-weight: 600;
  }}
  .row-sub {{
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 8.5pt;
    color: #334155;
    margin-top: 1px;
  }}
  .desc {{
    margin: 2px 0 0 0;
    font-size: 8.8pt;
    color: #1f2937;
  }}
  .meta-line {{
    margin: 2px 0 0 0;
    font-size: 8.2pt;
    color: #475569;
  }}
  ul {{
    margin: 2px 0 0 15px;
    padding: 0;
  }}
  li {{
    margin-bottom: 1.5px;
    font-size: 8.6pt;
    color: #1f2937;
  }}
  .note {{
    font-size: 8.1pt;
    color: #475569;
    font-style: italic;
    margin: 0 0 5px 0;
  }}
  .two-col {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 14px;
    row-gap: 3px;
  }}
  .two-col-item {{
    font-size: 8.4pt;
    color: #1f2937;
    break-inside: avoid;
  }}
  .award-row {{
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 8.6pt;
    margin-bottom: 3px;
    border-bottom: 0.5px dotted #e2e8f0;
    padding-bottom: 2px;
  }}
  .award-name {{
    font-weight: 600;
    color: #0f172a;
  }}
  .award-org {{
    font-size: 8.2pt;
    color: #475569;
    text-align: right;
    flex-shrink: 0;
  }}
  .cap-row {{
    margin: 0 0 3.5px 0;
    font-size: 8.6pt;
    color: #1f2937;
  }}
</style>
</head>
<body>
  <header class="header">
    <h1 class="name">{e(CV_DATA['name'])}</h1>
    <p class="headline">{e(CV_DATA['headline'])}</p>
    <p class="contact">{contact_line}</p>
    <p class="address">{e(CV_DATA['addresses'])}</p>
  </header>

  <h2>Professional Summary</h2>
  <p class="summary">{e(CV_DATA['summary'])}</p>

  <h2>Education & Academic Credentials</h2>
  {''.join(edu_html)}

  <h2>Engineering & Software Systems</h2>
  {''.join(proj_html)}

  <h2>Manuscripts in Preparation (Unpublished Research)</h2>
  <p class="note">All three studies are conducted strictly on public benchmarks and simulation testbeds. Complete manuscripts and unpublished numerical tables remain withheld pending formal peer review.</p>
  {''.join(res_html)}

  <h2>Leadership & Executive Committee Governance</h2>
  {''.join(exec_html)}

  <h2>Campus Lead, Ambassador & Program Highlights</h2>
  <div class="two-col">{outreach_html}</div>

  <h2>Honors, Competitions & Certificates</h2>
  {awards_html}

  <h2>Event Organization & Volunteering</h2>
  <ul>{events_html}</ul>

  <h2>Core Technical & Analytical Capabilities</h2>
  {cap_html}
</body>
</html>
"""


def generate_pdf(html_content: str) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        html_path = Path(tmp) / "cv.html"
        html_path.write_text(html_content, encoding="utf-8")
        cmd = [
            CHROME_BIN,
            "--headless",
            "--no-sandbox",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--print-to-pdf={PDF_OUT}",
            html_path.as_uri(),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        if not PDF_OUT.exists() or PDF_OUT.stat().st_size < 5000:
            raise RuntimeError(f"PDF generation produced invalid file: {res.stderr}")


def _p_xml(text: str, *, bold: bool = False, italic: bool = False, color: str = "1F2937",
           size_half_pt: int = 19, space_before: int = 0, space_after: int = 60,
           border_bottom: str | None = None, right_tab_text: str | None = None,
           right_tab_color: str = "475569", keep_next: bool = False) -> str:
    p_pr_parts = [f'<w:spacing w:before="{space_before}" w:after="{space_after}" w:line="252" w:lineRule="auto"/>']
    if keep_next:
        p_pr_parts.append("<w:keepNext/>")
    if border_bottom:
        p_pr_parts.append(
            f'<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="{border_bottom}"/></w:pBdr>'
        )
    if right_tab_text is not None:
        # 10080 twips usable width on A4/Letter with 0.65in margins -> right tab at 9900
        p_pr_parts.append('<w:tabs><w:tab w:val="right" w:pos="9900"/></w:tabs>')

    def run(txt: str, b: bool, it: bool, col: str, sz: int) -> str:
        rpr = [f'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>',
               f'<w:color w:val="{col}"/>',
               f'<w:sz w:val="{sz}"/>',
               f'<w:szCs w:val="{sz}"/>']
        if b:
            rpr.append("<w:b/>")
        if it:
            rpr.append("<w:i/>")
        return f'<w:r><w:rPr>{"".join(rpr)}</w:rPr><w:t xml:space="preserve">{xml_escape(txt)}</w:t></w:r>'

    runs = [run(text, bold, italic, color, size_half_pt)]
    if right_tab_text is not None:
        runs.append(f'<w:r><w:tab/></w:r>')
        runs.append(run(right_tab_text, False, False, right_tab_color, max(16, size_half_pt - 2)))

    return f'<w:p><w:pPr>{"".join(p_pr_parts)}</w:pPr>{"".join(runs)}</w:p>'


def _section_heading_xml(title: str) -> str:
    return _p_xml(
        title.upper(),
        bold=True,
        color="1E3A8A",
        size_half_pt=21,
        space_before=160,
        space_after=70,
        border_bottom="CBD5E1",
        keep_next=True,
    )


def _bullet_xml(text: str) -> str:
    return _p_xml(f"•  {text}", size_half_pt=18, color="1F2937", space_before=10, space_after=40)


def _kv_xml(key: str, val: str) -> str:
    rpr_b = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="0F172A"/><w:sz w:val="18"/><w:szCs w:val="18"/>'
    rpr_v = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="1F2937"/><w:sz w:val="18"/><w:szCs w:val="18"/>'
    return (
        '<w:p><w:pPr><w:spacing w:before="15" w:after="55" w:line="252" w:lineRule="auto"/></w:pPr>'
        f'<w:r><w:rPr>{rpr_b}</w:rPr><w:t xml:space="preserve">{xml_escape(key)}: </w:t></w:r>'
        f'<w:r><w:rPr>{rpr_v}</w:rPr><w:t xml:space="preserve">{xml_escape(val)}</w:t></w:r>'
        '</w:p>'
    )


def generate_docx() -> None:
    paragraphs: list[str] = []

    # Header
    paragraphs.append(_p_xml(CV_DATA["name"], bold=True, color="0F172A", size_half_pt=38, space_before=0, space_after=30))
    paragraphs.append(_p_xml(CV_DATA["headline"], bold=True, color="1D4ED8", size_half_pt=20, space_before=0, space_after=40))
    contact_str = "  |  ".join(lbl for lbl, _ in CV_DATA["contact_items"])
    paragraphs.append(_p_xml(contact_str, color="1F2937", size_half_pt=17, space_before=0, space_after=25))
    paragraphs.append(_p_xml(CV_DATA["addresses"], color="475569", size_half_pt=17, space_before=0, space_after=90, border_bottom="1E3A8A"))

    # Summary
    paragraphs.append(_section_heading_xml("Professional Summary"))
    paragraphs.append(_p_xml(CV_DATA["summary"], color="1F2937", size_half_pt=18, space_after=70))

    # Education
    paragraphs.append(_section_heading_xml("Education & Academic Credentials"))
    for edu in CV_DATA["education"]:
        paragraphs.append(_p_xml(edu["title"], bold=True, color="0F172A", size_half_pt=19, space_before=45, space_after=15, right_tab_text=edu["period"], keep_next=True))
        paragraphs.append(_p_xml(edu["subtitle"], color="334155", size_half_pt=17, space_after=35, right_tab_text=edu["location"]))
        for b in edu["bullets"]:
            paragraphs.append(_bullet_xml(b))

    # Engineering Projects
    paragraphs.append(_section_heading_xml("Engineering & Software Systems"))
    for proj in CV_DATA["projects"]:
        paragraphs.append(_p_xml(proj["title"], bold=True, color="0F172A", size_half_pt=19, space_before=55, space_after=20, right_tab_text=proj["subtitle"], right_tab_color="475569", keep_next=True))
        for b in proj["bullets"]:
            paragraphs.append(_bullet_xml(b))
        links_str = "  |  ".join(f"{lbl}: {href}" for lbl, href in proj["links"])
        paragraphs.append(_p_xml(f"Stack: {proj['stack']}  |  {links_str}", italic=True, color="475569", size_half_pt=16, space_after=55))

    # Unpublished Research
    paragraphs.append(_section_heading_xml("Manuscripts in Preparation (Unpublished Research)"))
    paragraphs.append(_p_xml("All three studies are conducted strictly on public benchmarks and simulation testbeds; complete manuscripts and unpublished numerical tables remain withheld prior to peer review.", italic=True, color="475569", size_half_pt=17, space_after=45))
    for r in CV_DATA["research"]:
        paragraphs.append(_p_xml(r["title"], bold=True, color="0F172A", size_half_pt=18, space_before=45, space_after=15, right_tab_text=r["status"], keep_next=True))
        paragraphs.append(_p_xml(r["meta"], color="1D4ED8", size_half_pt=17, space_after=15))
        paragraphs.append(_p_xml(r["summary"], color="1F2937", size_half_pt=18, space_after=50))

    # Executive Roles
    paragraphs.append(_section_heading_xml("Leadership & Executive Committee Governance"))
    for role, period, note in CV_DATA["executive_roles"]:
        paragraphs.append(_p_xml(role, bold=True, color="0F172A", size_half_pt=18, space_before=40, space_after=10, right_tab_text=period, keep_next=True))
        paragraphs.append(_p_xml(note, color="1F2937", size_half_pt=18, space_after=40))

    # Outreach
    paragraphs.append(_section_heading_xml("Campus Lead, Ambassador & Program Highlights"))
    for item in CV_DATA["outreach_roles"]:
        paragraphs.append(_bullet_xml(item))

    # Honors & Certificates
    paragraphs.append(_section_heading_xml("Honors, Competitions & Certificates"))
    for title, org in CV_DATA["awards_certificates"]:
        paragraphs.append(_p_xml(title, bold=True, color="0F172A", size_half_pt=18, space_before=25, space_after=25, right_tab_text=org))

    # Events & Volunteering
    paragraphs.append(_section_heading_xml("Event Organization & Volunteering"))
    for ev in CV_DATA["events_volunteering"]:
        paragraphs.append(_bullet_xml(ev))

    # Capabilities
    paragraphs.append(_section_heading_xml("Core Technical & Analytical Capabilities"))
    for k, v in CV_DATA["capabilities"]:
        paragraphs.append(_kv_xml(k, v))

    document_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    {''.join(paragraphs)}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="850" w:right="920" w:bottom="850" w:left="920" w:header="450" w:footer="450" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>"""

    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>"""

    rels_root = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>"""

    doc_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>"""

    core_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>MD Ibtashamur Rahman - Curriculum Vitae</dc:title>
  <dc:creator>MD Ibtashamur Rahman</dc:creator>
  <dc:subject>Industrial &amp; Production Engineering Portfolio &amp; CV</dc:subject>
</cp:coreProperties>"""

    app_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Portfolio CV Generator</Application>
</Properties>"""

    with zipfile.ZipFile(DOCX_OUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", rels_root)
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/_rels/document.xml.rels", doc_rels)
        zf.writestr("docProps/core.xml", core_xml)
        zf.writestr("docProps/app.xml", app_xml)


def main() -> None:
    PUBLIC_ASSETS.mkdir(parents=True, exist_ok=True)
    html_content = build_html_document()
    generate_pdf(html_content)
    generate_docx()
    print(f"Generated {PDF_OUT} ({PDF_OUT.stat().st_size} bytes)")
    print(f"Generated {DOCX_OUT} ({DOCX_OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
