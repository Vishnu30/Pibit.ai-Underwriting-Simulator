
// Scenario presets
const SCENARIOS = {
  clean_motor: {
    label: "Clean Motor – Salaried",
    applicantType: "motor",
    docQuality: "clean",
    dataSources: ["pan", "bank", "salary", "driving", "claims"],
    riskSignals: ["stable"]
  },
  sme_messy: {
    label: "SME – Messy Docs",
    applicantType: "sme",
    docQuality: "semi",
    dataSources: ["pan", "bank", "gst", "claims"],
    riskSignals: ["bankErratic"]
  },
  health_claim_heavy: {
    label: "Health – Claim Heavy",
    applicantType: "health",
    docQuality: "clean",
    dataSources: ["pan", "medical", "claims"],
    riskSignals: ["multiClaims"]
  },
  thin_file_loan: {
    label: "Personal Loan – Thin File",
    applicantType: "loan",
    docQuality: "semi",
    dataSources: ["pan", "bank"],
    riskSignals: ["thinFile", "incomeUnstable"]
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // Scenario selection
  const scenarioCards = document.querySelectorAll(".scenario-card");
  scenarioCards.forEach((card) => {
    card.addEventListener("click", () => {
      scenarioCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const key = card.dataset.scenario;
      applyScenario(SCENARIOS[key]);
      runSimulation(key);
    });
  });

  // Pill toggles (multi-select for dataSources and riskSignals, single for docQuality)
  document.querySelectorAll(".pill-row").forEach((row) => {
    const group = row.dataset.group;
    row.querySelectorAll(".pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        if (group === "dataSources" || group === "riskSignals") {
          pill.classList.toggle("active");
        } else {
          row.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
          pill.classList.add("active");
        }
      });
    });
  });

  document.getElementById("simulateBtn").addEventListener("click", () => {
    runSimulation();
  });

  // Auto-run default scenario
  applyScenario(SCENARIOS.clean_motor);
  runSimulation("clean_motor");
});

function applyScenario(scenario) {
  // Applicant type
  document.getElementById("applicantType").value = scenario.applicantType;

  // Data sources
  const dsRow = document.querySelector('.pill-row[data-group="dataSources"]');
  dsRow.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", scenario.dataSources.includes(p.dataset.value));
  });

  // Doc quality
  const dqRow = document.querySelector('.pill-row[data-group="docQuality"]');
  dqRow.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.value === scenario.docQuality);
  });

  // Risk signals
  const rsRow = document.querySelector('.pill-row[data-group="riskSignals"]');
  rsRow.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", scenario.riskSignals.includes(p.dataset.value));
  });

  const label = document.getElementById("scenarioLabel");
  label.textContent = scenario.label;
}

// Core simulation logic
function runSimulation(scenarioKey) {
  const applicantType = document.getElementById("applicantType").value;
  const dataSources = getActiveValues("dataSources");
  const docQuality = getSingleActive("docQuality");
  const riskSignals = getActiveValues("riskSignals");

  const context = {
    applicantType,
    dataSources,
    docQuality,
    riskSignals
  };

  const result = computeWorkflow(context);

  renderIngestion(result, context);
  renderEnrichment(result, context);
  renderModel(result, context);
  renderRules(result, context);
  renderDecision(result, context);
  renderPlatformSummary(result, context);

  document.getElementById("emptyState").classList.add("hidden");
  document.getElementById("resultsWrapper").classList.remove("hidden");

  // Highlight selected scenario label if not via scenario card
  if (!scenarioKey) {
    const label = document.getElementById("scenarioLabel");
    label.textContent = "Custom configuration";
  }
}

function getActiveValues(group) {
  const row = document.querySelector('.pill-row[data-group="' + group + '"]');
  if (!row) return [];
  return Array.from(row.querySelectorAll(".pill.active")).map((p) => p.dataset.value);
}

function getSingleActive(group) {
  const row = document.querySelector('.pill-row[data-group="' + group + '"]');
  if (!row) return null;
  const active = row.querySelector(".pill.active");
  return active ? active.dataset.value : null;
}

// Compute workflow metrics
function computeWorkflow(ctx) {
  // Base times (in ms)
  let ingestionTime = 150;
  let enrichmentTime = 200;
  let modelTime = 120;
  let rulesTime = 80;

  // Base scores
  let qualityScore = 70;
  let enrichmentScore = 65;
  let modelRiskScore = 50; // higher = riskier
  let modelConfidence = 75;
  let rulesSeverity = 0; // cumulative

  // Document quality effects
  if (ctx.docQuality === "clean") {
    ingestionTime -= 40;
    qualityScore += 15;
  } else if (ctx.docQuality === "semi") {
    // default
    qualityScore -= 5;
    ingestionTime += 20;
  } else if (ctx.docQuality === "noisy") {
    qualityScore -= 20;
    ingestionTime += 60;
  }

  // Data sources coverage
  const coverage = ctx.dataSources.length;
  if (coverage >= 5) {
    enrichmentScore += 15;
    modelConfidence += 10;
  } else if (coverage >= 3) {
    enrichmentScore += 5;
  } else if (coverage <= 1) {
    enrichmentScore -= 10;
    modelConfidence -= 15;
  }

  // Applicant type adjustments
  if (ctx.applicantType === "sme") {
    enrichmentTime += 40;
    modelTime += 20;
    modelRiskScore += 5;
  } else if (ctx.applicantType === "health") {
    modelRiskScore += 5;
  } else if (ctx.applicantType === "loan") {
    modelRiskScore += 3;
  }

  // Risk signals
  ctx.riskSignals.forEach((signal) => {
    if (signal === "incomeUnstable") {
      modelRiskScore += 12;
      modelConfidence -= 5;
    }
    if (signal === "multiClaims") {
      modelRiskScore += 18;
    }
    if (signal === "bankErratic") {
      modelRiskScore += 10;
    }
    if (signal === "thinFile") {
      modelRiskScore += 8;
      modelConfidence -= 12;
    }
    if (signal === "stable") {
      modelRiskScore -= 8;
      modelConfidence += 5;
    }
  });

  // Clamp and derive additional metrics
  qualityScore = clamp(qualityScore, 0, 100);
  enrichmentScore = clamp(enrichmentScore, 0, 100);
  modelRiskScore = clamp(modelRiskScore, 0, 100);
  modelConfidence = clamp(modelConfidence, 30, 99);

  const totalLatency = ingestionTime + enrichmentTime + modelTime + rulesTime;

  // Rules & severity
  const rulesTriggered = [];
  if (!ctx.dataSources.includes("pan")) {
    rulesTriggered.push({ type: "hard", label: "Missing core KYC document" });
    rulesSeverity += 25;
  }
  if (ctx.docQuality === "noisy") {
    rulesTriggered.push({ type: "soft", label: "Low quality documents – fallback/manual check" });
    rulesSeverity += 10;
  }
  if (ctx.riskSignals.includes("multiClaims")) {
    rulesTriggered.push({ type: "soft", label: "High historic claim frequency" });
    rulesSeverity += 15;
  }
  if (ctx.riskSignals.includes("bankErratic")) {
    rulesTriggered.push({ type: "soft", label: "Erratic bank statement cash flows" });
    rulesSeverity += 10;
  }
  if (ctx.riskSignals.includes("thinFile")) {
    rulesTriggered.push({ type: "soft", label: "Thin file – limited historical data" });
    rulesSeverity += 12;
  }

  // Final decision logic
  let decision = "manual";
  let decisionCopy = "Send to manual underwriter review.";
  if (modelRiskScore <= 35 && rulesSeverity <= 10 && modelConfidence >= 70) {
    decision = "approved";
    decisionCopy = "Auto-approve with post-issuance monitoring.";
  } else if (modelRiskScore >= 70 || rulesSeverity >= 30) {
    decision = "rejected";
    decisionCopy = "Decline based on current profile and risk signals.";
  }

  return {
    ingestionTime,
    enrichmentTime,
    modelTime,
    rulesTime,
    totalLatency,
    qualityScore,
    enrichmentScore,
    modelRiskScore,
    modelConfidence,
    rulesSeverity,
    rulesTriggered,
    decision,
    decisionCopy
  };
}

// Rendering

function renderIngestion(result, ctx) {
  const el = document.getElementById("stepIngestion");
  const qualityLabel =
    ctx.docQuality === "clean"
      ? "Clean & structured"
      : ctx.docQuality === "semi"
      ? "Semi-structured"
      : "Noisy / unstructured";

  el.innerHTML = `
    <p><strong>Document quality:</strong> ${qualityLabel}</p>
    <p><strong>Estimated parsing & OCR time:</strong> ~${result.ingestionTime} ms</p>
    <p><strong>Data quality score:</strong> ${result.qualityScore}/100</p>
    <div class="factor-row">
      ${
        ctx.docQuality === "clean"
          ? '<span class="factor-pill positive">Low error rate expected</span>'
          : ctx.docQuality === "noisy"
          ? '<span class="factor-pill negative">Higher manual fallback expectation</span>'
          : '<span class="factor-pill">Moderate parsing complexity</span>'
      }
    </div>
  `;
}

function renderEnrichment(result, ctx) {
  const el = document.getElementById("stepEnrichment");
  const ds = ctx.dataSources;
  const coverageText =
    ds.length >= 5
      ? "Rich coverage"
      : ds.length >= 3
      ? "Moderate coverage"
      : ds.length >= 1
      ? "Sparse coverage"
      : "No data sources selected";

  el.innerHTML = `
    <p><strong>Data coverage:</strong> ${coverageText} (${ds.length} sources)</p>
    <p><strong>Enrichment score:</strong> ${result.enrichmentScore}/100</p>
    <p><strong>Typical latency:</strong> ~${result.enrichmentTime} ms</p>
    <div class="factor-row">
      ${
        ds.includes("gst")
          ? '<span class="factor-pill positive">GST returns enhance SME stability view</span>'
          : ""
      }
      ${
        ds.includes("bank")
          ? '<span class="factor-pill positive">Bank flows available for cashflow analysis</span>'
          : ""
      }
      ${
        ds.includes("claims")
          ? '<span class="factor-pill">Claims history available for pattern checks</span>'
          : ""
      }
      ${
        ds.length <= 1
          ? '<span class="factor-pill negative">Limited data → higher model uncertainty</span>'
          : ""
      }
    </div>
  `;
}

function renderModel(result, ctx) {
  const el = document.getElementById("stepModel");

  const riskBand =
    result.modelRiskScore <= 35
      ? "Low modelled risk"
      : result.modelRiskScore <= 65
      ? "Medium modelled risk"
      : "High modelled risk";

  const factors = [];

  if (ctx.riskSignals.includes("multiClaims")) {
    factors.push({ label: "High historic claim frequency (+18)", type: "negative" });
  }
  if (ctx.riskSignals.includes("bankErratic")) {
    factors.push({ label: "Erratic bank cash flows (+10)", type: "negative" });
  }
  if (ctx.riskSignals.includes("incomeUnstable")) {
    factors.push({ label: "Income instability (+12)", type: "negative" });
  }
  if (ctx.riskSignals.includes("thinFile")) {
    factors.push({ label: "Thin file / limited data (+8)", type: "negative" });
  }
  if (ctx.riskSignals.includes("stable")) {
    factors.push({ label: "Stable profile (-8)", type: "positive" });
  }
  if (ctx.docQuality === "clean") {
    factors.push({ label: "High quality docs (confidence +)", type: "positive" });
  }
  if (ctx.dataSources.length >= 5) {
    factors.push({ label: "Rich data coverage (confidence +)", type: "positive" });
  }

  el.innerHTML = `
    <p><strong>Modelled risk score:</strong> ${result.modelRiskScore}/100 (${riskBand})</p>
    <p><strong>Model confidence:</strong> ${result.modelConfidence}%</p>
    <div class="factor-row">
      ${
        factors.length
          ? factors
              .map(
                (f) =>
                  `<span class="factor-pill ${
                    f.type === "positive" ? "positive" : "negative"
                  }">${f.label}</span>`
              )
              .join("")
          : '<span class="factor-pill">No strong model factors highlighted in this demo case</span>'
      }
    </div>
  `;
}

function renderRules(result, ctx) {
  const el = document.getElementById("stepRules");

  let overview = "";
  if (!result.rulesTriggered.length) {
    overview = "No blocking rules triggered. Case can rely heavily on model output.";
  } else if (result.rulesSeverity <= 20) {
    overview = "Non-blocking rules triggered. Review context, but model can still drive decision.";
  } else {
    overview =
      "One or more important rules triggered. Platform routes this towards manual or stricter review.";
  }

  el.innerHTML = `
    <p><strong>Rules severity index:</strong> ${result.rulesSeverity}</p>
    <p>${overview}</p>
    <div>
      ${
        !result.rulesTriggered.length
          ? '<span class="badge good">No rule flags</span>'
          : result.rulesTriggered
              .map((r) => {
                const cls = r.type === "hard" ? "risk" : "warn";
                return `<span class="badge ${cls}">${r.label}</span>`;
              })
              .join("")
      }
    </div>
  `;
}

function renderDecision(result, ctx) {
  const el = document.getElementById("stepDecision");

  const cls =
    result.decision === "approved"
      ? "approved"
      : result.decision === "rejected"
      ? "rejected"
      : "manual";

  const labelText =
    result.decision === "approved"
      ? "Auto-approved"
      : result.decision === "rejected"
      ? "Declined"
      : "Manual review";

  el.innerHTML = `
    <div class="decision-label ${cls}">${labelText}</div>
    <div class="decision-summary">${result.decisionCopy}</div>
    <div class="latency-row">
      <span>Total workflow latency: ~${result.totalLatency} ms</span>
      <div class="latency-bar"><div class="latency-fill"></div></div>
    </div>
    <p class="decision-summary">
      This view is what an underwriter or ops user might see in a platform like Pibit.ai to
      quickly trust, override, or drill into the decision.
    </p>
  `;

  const bar = el.querySelector(".latency-fill");
  requestAnimationFrame(() => {
    // Map latency (min 300, max 900) to 20–100%
    const pct = clamp(((result.totalLatency - 300) / (900 - 300)) * 80 + 20, 20, 100);
    bar.style.width = pct + "%";
  });
}

function renderPlatformSummary(result, ctx) {
  const el = document.getElementById("platformSummary");

  const scaleCopy =
    result.totalLatency <= 450
      ? "This configuration looks ready for real-time underwriting at scale."
      : "Latency is acceptable but can be optimised for stricter SLAs.";

  const riskCopy =
    result.decision === "approved"
      ? "The platform can route this case straight-through while retaining full audit trace."
      : result.decision === "manual"
      ? "The platform correctly identifies this case as borderline and sends it to manual review with context."
      : "The platform leans conservative here, reducing downstream loss risk at the cost of approval rate.";

  el.innerHTML = `
    <p><strong>Platform perspective</strong></p>
    <ul>
      <li>${scaleCopy}</li>
      <li>${riskCopy}</li>
      <li>Data coverage: ${ctx.dataSources.length} sources • Document quality: ${
    ctx.docQuality || "n/a"
  }</li>
      <li>AI explainability: surfaced model risk score, confidence and key drivers for underwriters.</li>
    </ul>
  `;
}

// Helpers
function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}
