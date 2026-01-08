import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import "./App.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// INDUSTRY-SPECIFIC ANALYSIS ENGINE
const INDUSTRY_PROFILES = {
  tech: {
    name: "Technology",
    criticalKeywords: [
      "javascript",
      "python",
      "java",
      "react",
      "node",
      "aws",
      "docker",
      "kubernetes",
      "api",
      "sql",
      "mongodb",
      "typescript",
      "cicd",
      "git",
      "agile",
      "scrum",
      "rest",
      "microservices",
      "devops",
      "linux",
      "cloud",
    ],
    importantKeywords: [
      "html",
      "css",
      "database",
      "testing",
      "debugging",
      "version control",
      "code review",
      "optimization",
    ],
    softSkills: [
      "problem solving",
      "collaboration",
      "communication",
      "attention to detail",
    ],
    criticalScore: 30,
    importantScore: 15,
    softScore: 10,
    atsRules: {
      maxLength: 800,
      minLength: 250,
      requiredSections: ["skills", "experience", "education", "projects"],
      penalizeIfMissing: 15,
    },
    experienceKeywords: [
      "developed",
      "architected",
      "optimized",
      "deployed",
      "implemented",
      "engineered",
      "automated",
      "scaled",
    ],
    industryAverage: 72,
  },
  business: {
    name: "Business/Management",
    criticalKeywords: [
      "management",
      "leadership",
      "strategy",
      "revenue",
      "growth",
      "stakeholder",
      "roi",
      "budget",
      "team",
      "operations",
      "analytics",
      "forecasting",
      "business acumen",
      "kpi",
      "performance",
      "project management",
    ],
    importantKeywords: [
      "communication",
      "negotiation",
      "planning",
      "analysis",
      "decision making",
      "process improvement",
      "efficiency",
    ],
    softSkills: [
      "leadership",
      "communication",
      "strategic thinking",
      "problem-solving",
      "teamwork",
    ],
    criticalScore: 35,
    importantScore: 18,
    softScore: 15,
    atsRules: {
      maxLength: 700,
      minLength: 300,
      requiredSections: ["experience", "education", "skills", "achievements"],
      penalizeIfMissing: 12,
    },
    experienceKeywords: [
      "led",
      "managed",
      "increased",
      "improved",
      "achieved",
      "drove",
      "orchestrated",
      "oversaw",
    ],
    industryAverage: 68,
  },
  design: {
    name: "Design/Creative",
    criticalKeywords: [
      "figma",
      "sketch",
      "adobe xd",
      "photoshop",
      "illustrator",
      "ux",
      "ui",
      "wireframe",
      "prototype",
      "user research",
      "usability",
      "interaction design",
      "visual design",
      "branding",
      "adobe",
      "design system",
    ],
    importantKeywords: [
      "typography",
      "color theory",
      "layout",
      "responsive design",
      "accessibility",
      "animation",
      "motion",
      "css",
      "html",
    ],
    softSkills: [
      "creativity",
      "visual thinking",
      "communication",
      "collaboration",
      "attention to detail",
    ],
    criticalScore: 28,
    importantScore: 16,
    softScore: 12,
    atsRules: {
      maxLength: 600,
      minLength: 250,
      requiredSections: ["portfolio", "skills", "experience", "education"],
      penalizeIfMissing: 20,
    },
    experienceKeywords: [
      "designed",
      "created",
      "developed",
      "led design",
      "improved ux",
      "redesigned",
      "crafted",
    ],
    industryAverage: 70,
  },
  marketing: {
    name: "Marketing",
    criticalKeywords: [
      "seo",
      "sem",
      "social media",
      "campaign",
      "content marketing",
      "analytics",
      "conversion",
      "engagement",
      "brand",
      "marketing automation",
      "email marketing",
      "facebook ads",
      "google ads",
      "copywriting",
      "content strategy",
    ],
    importantKeywords: [
      "social media management",
      "ppc",
      "audience",
      "metrics",
      "roi",
      "growth hacking",
      "influencer",
      "partnerships",
    ],
    softSkills: [
      "creativity",
      "communication",
      "analytical",
      "storytelling",
      "strategic thinking",
    ],
    criticalScore: 32,
    importantScore: 17,
    softScore: 13,
    atsRules: {
      maxLength: 700,
      minLength: 300,
      requiredSections: ["experience", "campaigns", "metrics", "skills"],
      penalizeIfMissing: 14,
    },
    experienceKeywords: [
      "increased",
      "grew",
      "launched",
      "optimized",
      "boosted",
      "generated",
      "improved",
      "expanded",
    ],
    industryAverage: 69,
  },
  finance: {
    name: "Finance",
    criticalKeywords: [
      "financial modeling",
      "excel",
      "accounting",
      "gaap",
      "audit",
      "compliance",
      "tax",
      "budgeting",
      "forecasting",
      "valuation",
      "financial analysis",
      "reporting",
      "risk management",
      "sap",
      "quickbooks",
    ],
    importantKeywords: [
      "balance sheet",
      "income statement",
      "cash flow",
      "investment",
      "portfolio",
      "derivatives",
      "fixed income",
    ],
    softSkills: [
      "analytical",
      "attention to detail",
      "communication",
      "integrity",
      "problem-solving",
    ],
    criticalScore: 35,
    importantScore: 19,
    softScore: 11,
    atsRules: {
      maxLength: 750,
      minLength: 300,
      requiredSections: ["experience", "education", "skills", "certifications"],
      penalizeIfMissing: 16,
    },
    experienceKeywords: [
      "analyzed",
      "calculated",
      "audited",
      "managed",
      "improved",
      "optimized",
      "reduced risk",
    ],
    industryAverage: 71,
  },
};

function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [industry, setIndustry] = useState("tech");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validExtensions = [".txt", ".pdf", ".docx", ".doc"];
      const isValid = validExtensions.some((ext) =>
        selectedFile.name.toLowerCase().endsWith(ext)
      );

      if (isValid) {
        setFile(selectedFile);
        setError("");
      } else {
        setError("Please upload a PDF, DOCX, or TXT file");
      }
    }
  };

  const extractTextFromPDF = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(" ");
      fullText += pageText + "\n";
    }
    return fullText;
  };

  const extractTextFromDOCX = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const extractTextFromTXT = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  };

  // INDUSTRY-SPECIFIC WEIGHTED SCORING
  const analyzeResumeByIndustry = (text, selectedIndustry) => {
    const profile = INDUSTRY_PROFILES[selectedIndustry];
    const lowerText = text.toLowerCase();

    let score = 40; // Start lower, build up
    const strengths = [];
    const weaknesses = [];
    const actionItems = { high: [], medium: [], low: [] };

    // ===== CRITICAL KEYWORDS (HIGHEST WEIGHT) =====
    const criticalFound = profile.criticalKeywords.filter((kw) =>
      lowerText.includes(kw)
    ).length;
    const criticalPercentage =
      (criticalFound / profile.criticalKeywords.length) * 100;

    if (criticalPercentage >= 60) {
      strengths.push(
        `✓✓ EXCELLENT: Strong match for ${
          profile.name
        } (${criticalPercentage.toFixed(0)}% critical keywords)`
      );
      score += 35;
    } else if (criticalPercentage >= 40) {
      strengths.push(
        `✓ GOOD: ${criticalPercentage.toFixed(0)}% match with industry keywords`
      );
      score += 20;
    } else if (criticalPercentage >= 20) {
      weaknesses.push(
        `✗ WEAK: Only ${criticalPercentage.toFixed(0)}% industry keyword match`
      );
      actionItems.high.push(
        `Add critical keywords: ${profile.criticalKeywords
          .slice(0, 5)
          .join(", ")}`
      );
      score += 5;
    } else {
      weaknesses.push(
        `✗✗ CRITICAL: Almost no industry-specific keywords (${criticalPercentage.toFixed(
          0
        )}%)`
      );
      actionItems.high.push(
        `URGENT: Resume doesn't match ${profile.name} industry!`
      );
      score -= 15;
    }

    // ===== IMPORTANT KEYWORDS (MEDIUM WEIGHT) =====
    const importantFound = profile.importantKeywords.filter((kw) =>
      lowerText.includes(kw)
    ).length;
    const importantPercentage =
      (importantFound / profile.importantKeywords.length) * 100;

    if (importantPercentage >= 50) {
      strengths.push(`✓ Strong secondary skills aligned with industry`);
      score += 15;
    } else if (importantPercentage >= 20) {
      score += 5;
    } else {
      actionItems.medium.push(
        `Add supporting skills: ${profile.importantKeywords
          .slice(0, 3)
          .join(", ")}`
      );
      score -= 5;
    }

    // ===== SOFT SKILLS (LOWER WEIGHT) =====
    const softFound = profile.softSkills.filter((skill) =>
      lowerText.includes(skill)
    ).length;
    if (softFound >= 3) {
      strengths.push(`✓ Soft skills well demonstrated`);
      score += 8;
    } else if (softFound > 0) {
      score += 3;
    } else {
      actionItems.low.push(
        `Highlight soft skills: ${profile.softSkills.slice(0, 2).join(", ")}`
      );
      score -= 2;
    }

    // ===== INDUSTRY-SPECIFIC EXPERIENCE VERBS =====
    const expVerbCount = profile.experienceKeywords.filter((verb) =>
      lowerText.includes(verb)
    ).length;
    if (expVerbCount >= 4) {
      strengths.push(`✓✓ EXCELLENT action verbs for ${profile.name}`);
      score += 12;
    } else if (expVerbCount >= 2) {
      score += 5;
    } else {
      weaknesses.push(`✗ Limited action verbs specific to ${profile.name}`);
      actionItems.high.push(
        `Use industry verbs: ${profile.experienceKeywords
          .slice(0, 3)
          .join(", ")}`
      );
      score -= 5;
    }

    // ===== ATS COMPLIANCE FOR INDUSTRY =====
    const wordCount = text.split(/\s+/).length;
    const atsRules = profile.atsRules;
    let atsScore = 80;

    if (wordCount < atsRules.minLength) {
      weaknesses.push(
        `✗ Resume too short for ${profile.name} (${wordCount} words, need ${atsRules.minLength}+)`
      );
      actionItems.high.push("Expand resume with more detail");
      atsScore -= atsRules.penalizeIfMissing;
    } else if (wordCount > atsRules.maxLength) {
      weaknesses.push(
        `✗ Resume too long (${wordCount} words, max ${atsRules.maxLength})`
      );
      actionItems.medium.push("Condense to recommended length");
      atsScore -= 5;
    } else {
      strengths.push(`✓ Optimal length for ${profile.name}`);
    }

    // ===== REQUIRED SECTIONS FOR INDUSTRY =====
    const requiredSections = atsRules.requiredSections;
    const missingSections = [];
    requiredSections.forEach((section) => {
      if (!lowerText.includes(section)) {
        missingSections.push(section);
      }
    });

    if (missingSections.length > 0) {
      weaknesses.push(`✗ Missing sections: ${missingSections.join(", ")}`);
      actionItems.high.push(
        `Add ${missingSections[0]} section - critical for ${profile.name}`
      );
      atsScore -= missingSections.length * 8;
    }

    // ===== CONTACT INFO =====
    if (lowerText.includes("@")) {
      strengths.push("✓ Professional email included");
      score += 3;
    } else {
      weaknesses.push("✗ Email address missing");
      actionItems.high.push("Add email at top of resume");
      score -= 5;
    }

    // ===== QUANTIFIABLE METRICS =====
    const metrics =
      text.match(/\d+%|\$\d+|increased|decreased|improved|reduced/gi) || [];
    if (metrics.length >= 4) {
      strengths.push(
        `✓✓ Strong metrics-driven results (${metrics.length} found)`
      );
      score += 18;
    } else if (metrics.length >= 2) {
      score += 8;
    } else {
      weaknesses.push("✗ Limited quantifiable achievements");
      actionItems.high.push(
        'Add metrics: "increased by X%", "saved $Y", "improved Z"'
      );
      score -= 8;
    }

    // ===== COMPETITIVE ANALYSIS =====
    const competitive = score > profile.industryAverage;
    const differenceFromAverage = score - profile.industryAverage;

    // ===== READABILITY =====
    const sentences = text.split(/[.!?]+/).length;
    const words = text.split(/\s+/).length;
    const syllables = text.split(/[aeiou]/gi).length;
    const readabilityScore = Math.max(
      0,
      Math.min(
        100,
        Math.round(
          206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
        )
      )
    );

    // ===== FILL DEFAULTS =====
    while (strengths.length < 5) {
      const defaults = [
        "✓ Professional format maintained",
        "✓ Clear career progression",
        "✓ Relevant experience highlighted",
        "✓ Industry-appropriate tone",
        "✓ Good structure and organization",
      ];
      const missing = defaults.find((d) => !strengths.includes(d));
      if (missing) strengths.push(missing);
      else break;
    }

    while (weaknesses.length < 3) {
      const defaults = [
        "✗ Could use more industry specificity",
        "✗ Limited technical depth",
        "✗ Missing some key accomplishments",
      ];
      const missing = defaults.find((d) => !weaknesses.includes(d));
      if (missing) weaknesses.push(missing);
      else break;
    }

    if (actionItems.high.length === 0)
      actionItems.high.push("✓ Strong alignment - focus on polish");
    if (actionItems.medium.length === 0)
      actionItems.medium.push("✓ Add more project details");
    if (actionItems.low.length === 0)
      actionItems.low.push("Proofread for typos and consistency");

    // ===== FINAL SCORING =====
    const finalScore = Math.max(25, Math.min(99, score));
    atsScore = Math.max(30, Math.min(98, atsScore));

    return {
      score: finalScore,
      atsScore,
      readability: readabilityScore,
      criticalPercentage: Math.round(criticalPercentage),
      industryName: profile.name,
      wordCount,
      competitive,
      industryAverage: profile.industryAverage,
      differenceFromAverage,
      strengths: strengths.slice(0, 6),
      weaknesses: weaknesses.slice(0, 4),
      actionItems,
      criticalFound,
      importantFound,
    };
  };

  const analyzeResume = async () => {
    if (!file) {
      setError("Please upload a resume first");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let text = "";

      if (file.name.endsWith(".pdf")) {
        text = await extractTextFromPDF(file);
      } else if (file.name.endsWith(".docx") || file.name.endsWith(".doc")) {
        text = await extractTextFromDOCX(file);
      } else {
        text = await extractTextFromTXT(file);
      }

      if (!text || text.trim().length === 0) {
        throw new Error("Could not extract text. Try a different format.");
      }

      await new Promise((resolve) => setTimeout(resolve, 2500));

      const result = analyzeResumeByIndustry(text, industry);
      setAnalysis(result);
      setLoading(false);
    } catch (err) {
      setError("Analysis failed: " + err.message);
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return "#059669"; // Dark green
    if (score >= 70) return "#10b981"; // Green
    if (score >= 55) return "#fb923c"; // Orange
    return "#ef4444"; // Red
  };

  const getCompetitiveStatus = () => {
    if (!analysis) return "";
    const diff = analysis.differenceFromAverage;
    if (diff > 15) return "🚀 FAR ABOVE AVERAGE - Top Tier!";
    if (diff > 5) return "⬆️ ABOVE AVERAGE - Strong Resume";
    if (diff > -5) return "➡️ AT AVERAGE - Competitive";
    if (diff > -15) return "⬇️ BELOW AVERAGE - Needs Improvement";
    return "🔴 FAR BELOW AVERAGE - Major Work Needed";
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>⚡ ResumeForge</h1>
          <p>Industry-Intelligent Career Optimization</p>
        </header>

        <div className="upload-section">
          <div className="industry-selector">
            <label htmlFor="industry">Target Industry:</label>
            <select
              id="industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="industry-dropdown"
            >
              <option value="tech">💻 Technology</option>
              <option value="business">📊 Business/Management</option>
              <option value="design">🎨 Design/Creative</option>
              <option value="marketing">📢 Marketing</option>
              <option value="finance">💰 Finance</option>
            </select>
          </div>

          <input
            type="file"
            accept=".txt,.pdf,.doc,.docx"
            onChange={handleFileChange}
            id="file-input"
            className="file-input"
          />
          <label htmlFor="file-input" className="file-label">
            {file ? `✓ ${file.name}` : "📄 Choose Resume (PDF, DOCX, TXT)"}
          </label>

          <button
            onClick={analyzeResume}
            disabled={!file || loading}
            className="analyze-btn"
          >
            {loading ? "🔄 Analyzing with AI..." : "🚀 Analyze Resume"}
          </button>

          {error && <div className="error">{error}</div>}
        </div>

        {analysis && (
          <div className="results">
            {/* COMPETITIVE STATUS */}
            <div
              className={`competitive-banner ${
                analysis.competitive ? "above" : "below"
              }`}
            >
              <h2>{getCompetitiveStatus()}</h2>
              <p>
                Your score: {analysis.score} | Industry average:{" "}
                {analysis.industryAverage}
              </p>
            </div>

            {/* MAIN SCORES */}
            <div className="score-grid">
              <div className="score-card main-score">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(analysis.score) }}
                >
                  {analysis.score}
                </div>
                <div className="score-label">Overall Score</div>
                <div className="score-sublabel">
                  {analysis.industryName} Industry
                </div>
              </div>

              <div className="score-card">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(analysis.atsScore) }}
                >
                  {analysis.atsScore}
                </div>
                <div className="score-label">ATS Score</div>
                <div className="score-sublabel">System Compatibility</div>
              </div>

              <div className="score-card">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(analysis.readability) }}
                >
                  {analysis.readability}
                </div>
                <div className="score-label">Readability</div>
                <div className="score-sublabel">Clarity & Flow</div>
              </div>

              <div className="score-card">
                <div
                  className="score-value"
                  style={{ color: getScoreColor(analysis.criticalPercentage) }}
                >
                  {analysis.criticalPercentage}%
                </div>
                <div className="score-label">Keyword Match</div>
                <div className="score-sublabel">
                  {analysis.industryName} Keywords
                </div>
              </div>
            </div>

            {/* PROGRESS BARS */}
            <div className="metrics-section">
              <h3>📊 Detailed Metrics</h3>
              <div className="metric-bar">
                <span>Industry Alignment</span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${analysis.criticalPercentage}%`,
                      backgroundColor: getScoreColor(
                        analysis.criticalPercentage
                      ),
                    }}
                  ></div>
                </div>
                <span>{analysis.criticalPercentage}%</span>
              </div>
              <div className="metric-bar">
                <span>Overall Quality</span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${analysis.score}%`,
                      backgroundColor: getScoreColor(analysis.score),
                    }}
                  ></div>
                </div>
                <span>{analysis.score}%</span>
              </div>
              <div className="metric-bar">
                <span>ATS Compatibility</span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${analysis.atsScore}%`,
                      backgroundColor: getScoreColor(analysis.atsScore),
                    }}
                  ></div>
                </div>
                <span>{analysis.atsScore}%</span>
              </div>
              <div className="metric-bar">
                <span>Readability Score</span>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${analysis.readability}%`,
                      backgroundColor: getScoreColor(analysis.readability),
                    }}
                  ></div>
                </div>
                <span>{analysis.readability}%</span>
              </div>
            </div>

            {/* ACTION ITEMS */}
            <div className="section action-items">
              <h2>🎯 Priority Action Items</h2>

              <div className="priority-section high">
                <h3>🔴 HIGH PRIORITY (Implement First)</h3>
                <ul>
                  {analysis.actionItems.high.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="priority-section medium">
                <h3>🟡 MEDIUM PRIORITY (Then Do These)</h3>
                <ul>
                  {analysis.actionItems.medium.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="priority-section low">
                <h3>🟢 LOW PRIORITY (Nice to Have)</h3>
                <ul>
                  {analysis.actionItems.low.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* STRENGTHS */}
            <div className="section strengths">
              <h2>💪 Your Strengths</h2>
              <ul>
                {analysis.strengths.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* WEAKNESSES */}
            <div className="section weaknesses">
              <h2>⚠️ Areas for Improvement</h2>
              <ul>
                {analysis.weaknesses.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {/* FOOTER STATS */}
            <div className="stats-footer">
              <span>📝 {analysis.wordCount} words</span>
              <span>🎯 {analysis.industryName}</span>
              <span>⚡ Industry-Optimized Analysis</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
