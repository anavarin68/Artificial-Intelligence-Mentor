const SECTION_ALIASES = {
  summary: ["summary", "professional summary", "objective", "profile"],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "employment history",
  ],
  education: ["education", "academic background", "academics"],
  skills: ["skills", "technical skills", "core skills", "core competencies"],
  projects: ["projects", "key projects", "personal projects"],
  certifications: ["certifications", "certificates", "licenses"],
};

const ACTION_VERB_PATTERN = /\b(led|built|developed|designed|managed|improved|implemented|created|optimized|analyzed|collaborated|delivered|automated|launched|architected|coordinated|streamlined|scaled|mentored|resolved|reduced|increased)\b/gi;
const METRIC_PATTERN = /\b(\d+%|\$?\d+(?:\.\d+)?(?:k|m|b)?|\d+\s*(?:million|thousand|hundred|projects?|teams?|months?|weeks?|days?))\b/gi;
const TABLE_PATTERN = /\|\s*[^\n]+\|/;
const HTML_PATTERN = /<[^>]+>/;
const IMAGE_PATTERN = /!\[[^\]]*\]\([^\)]+\)/;
const BULLET_PATTERN = /^\s*[-*•]/m;
const NUMBERED_PATTERN = /^\s*\d+[.)]/m;
const WORD_PATTERN = /\b[\w'-]+\b/g;
const VOWEL_GROUP_PATTERN = /[aeiouy]+/gi;

const DEFAULT_ROLE_KEYWORDS = [
  "strategy",
  "analysis",
  "development",
  "leadership",
  "collaboration",
  "automation",
  "optimization",
  "delivery",
  "engineering",
  "communication",
  "problem solving",
  "testing",
  "architecture",
  "project management",
  "data",
  "research",
  "implementation",
  "improvement",
  "design",
  "quality",
];

const KEYWORD_PATTERNS = DEFAULT_ROLE_KEYWORDS.map(
  (keyword) => new RegExp(`\\b${keyword.replace(/\\s+/g, "\\s+")}\\b`, "i")
);

const ALGORITHM_WEIGHTS = {
  completeness: 0.3,
  impact: 0.25,
  compatibility: 0.2,
  keyword: 0.15,
  readability: 0.1,
};

const SCORE_CACHE = new Map();
const MAX_CACHE_SIZE = 40;

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getNormalizedText(content) {
  return (content || "").replace(/\r\n/g, "\n").trim();
}

function getWords(content) {
  return content.match(WORD_PATTERN) || [];
}

function countSyllables(word) {
  const groups = (word.toLowerCase().match(VOWEL_GROUP_PATTERN) || []).length;
  return Math.max(groups, 1);
}

function buildContentStats(content) {
  const normalized = getNormalizedText(content);
  const words = getWords(normalized);
  const sentences = normalized
    .split(/[.!?]+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const uniqueWordCount = new Set(words.map((word) => word.toLowerCase())).size;
  const actionVerbCount = (normalized.match(ACTION_VERB_PATTERN) || []).length;
  const metricCount = (normalized.match(METRIC_PATTERN) || []).length;
  const hasTable = TABLE_PATTERN.test(normalized);
  const hasHtml = HTML_PATTERN.test(normalized);
  const hasImage = IMAGE_PATTERN.test(normalized);
  const hasBullets = BULLET_PATTERN.test(normalized);
  const hasNumberedLists = NUMBERED_PATTERN.test(normalized);
  const keywordHits = KEYWORD_PATTERNS.reduce(
    (total, pattern) => total + (pattern.test(normalized) ? 1 : 0),
    0
  );

  const syllableCount = words.reduce((total, word) => total + countSyllables(word), 0);

  return {
    normalized,
    words,
    sentences,
    lines,
    wordCount: words.length,
    lineCount: lines.length,
    sentenceCount: sentences.length,
    uniqueWordCount,
    actionVerbCount,
    metricCount,
    hasTable,
    hasHtml,
    hasImage,
    hasBullets,
    hasNumberedLists,
    keywordHits,
    averageSentenceLength: sentences.length ? words.length / sentences.length : 0,
    averageWordLength: words.length
      ? words.reduce((total, word) => total + word.length, 0) / words.length
      : 0,
    averageSyllablesPerWord: words.length ? syllableCount / words.length : 0,
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeSectionHeading(line) {
  return (line || "")
    .replace(/^#{1,6}\s+/, "")
    .replace(/^[>*-]\s+/, "")
    .replace(/^[*_`]+|[*_`]+$/g, "")
    .trim();
}

function matchesSectionHeading(line, aliases) {
  const normalizedLine = normalizeSectionHeading(line).toLowerCase();

  return aliases.some((alias) => {
    const escaped = escapeRegExp(alias);
    const sectionPattern = new RegExp(
      `^${escaped}(?:\\s*[:\\-–—|]\\s*.*)?$`,
      "i"
    );

    return sectionPattern.test(normalizedLine);
  });
}

function extractSections(content) {
  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const sectionResult = {};

  for (const [sectionName, aliases] of Object.entries(SECTION_ALIASES)) {
    sectionResult[sectionName] = lines.some((line) =>
      matchesSectionHeading(line, aliases)
    );
  }

  return sectionResult;
}

function runCompletenessAlgorithm(stats, sections) {
  let score = 55;
  const feedback = [];
  const warnings = [];

  const sectionRules = [
    { key: "summary", label: "professional summary", bonus: 10, warning: "Missing professional summary." },
    { key: "experience", label: "work experience", bonus: 15, warning: "Missing work experience section." },
    { key: "skills", label: "skills", bonus: 10, warning: "Consider adding a skills section." },
    { key: "education", label: "education", bonus: 6, warning: null },
    { key: "projects", label: "projects", bonus: 6, warning: null },
    { key: "certifications", label: "certifications", bonus: 4, warning: null },
  ];

  for (const rule of sectionRules) {
    if (sections[rule.key]) {
      feedback.push(`✓ Has ${rule.label} section`);
      score += rule.bonus;
    } else if (rule.warning) {
      warnings.push(rule.warning);
      score -= Math.min(8, rule.bonus);
    }
  }

  if (stats.lineCount >= 12) {
    feedback.push("✓ Good document structure");
    score += 4;
  } else {
    warnings.push("Resume structure looks thin. Add more section detail.");
    score -= 6;
  }

  return { score: clampScore(score), feedback, warnings };
}

function runImpactAlgorithm(stats) {
  let score = 55;
  const feedback = [];
  const warnings = [];

  if (stats.wordCount >= 350 && stats.wordCount <= 2000) {
    feedback.push("✓ Good length");
    score += 14;
  } else if (stats.wordCount < 350) {
    warnings.push("Resume is quite short. Aim for 400-800 words.");
    score -= 16;
  } else {
    warnings.push("Resume is long. Try to keep it concise (< 2000 words).");
    score -= 10;
  }

  if (stats.actionVerbCount >= 4) {
    feedback.push(`✓ Uses action verbs (${stats.actionVerbCount} found)`);
    score += 15;
  } else {
    warnings.push("Use more action verbs (Led, Built, Developed, etc.).");
    score -= 14;
  }

  if (stats.metricCount >= 2) {
    feedback.push(`✓ Includes metrics (${stats.metricCount} found)`);
    score += 15;
  } else {
    warnings.push("Add quantifiable metrics (%, numbers, team size, etc.).");
    score -= 14;
  }

  const lexicalDiversity = stats.wordCount ? stats.uniqueWordCount / stats.wordCount : 0;
  if (lexicalDiversity >= 0.45) {
    feedback.push("✓ Balanced vocabulary variety");
    score += 8;
  } else if (stats.wordCount > 0) {
    warnings.push("Vocabulary is repetitive. Add more specific accomplishment language.");
    score -= 8;
  }

  return { score: clampScore(score), feedback, warnings };
}

function runCompatibilityAlgorithm(stats) {
  let score = 80;
  const feedback = [];
  const warnings = [];

  if (stats.hasBullets || stats.hasNumberedLists) {
    feedback.push("✓ Uses list structure that ATS can parse");
    score += 8;
  } else {
    warnings.push("Use bullet points or structured lists for easier ATS parsing.");
    score -= 12;
  }

  if (stats.hasHtml) {
    warnings.push("⚠ Contains HTML tags. Recruiters may have issues parsing this.");
    score -= 15;
  }

  if (stats.hasTable) {
    warnings.push("⚠ Contains tables. ATS parsers may struggle with tables.");
    score -= 18;
  }

  if (stats.hasImage) {
    warnings.push("⚠ Contains images. Most ATS systems cannot parse images.");
    score -= 18;
  }

  if (stats.lineCount >= 8 && stats.lineCount <= 80) {
    feedback.push("✓ Reasonable layout density");
    score += 6;
  } else if (stats.lineCount > 80) {
    warnings.push("Resume looks too dense. Simplify formatting for ATS.");
    score -= 8;
  }

  return { score: clampScore(score), feedback, warnings };
}

function runKeywordAlgorithm(stats, sections) {
  let score = 50;
  const feedback = [];
  const warnings = [];

  if (stats.keywordHits >= 6) {
    feedback.push(`✓ Strong keyword coverage (${stats.keywordHits} matches)`);
    score += 24;
  } else if (stats.keywordHits >= 3) {
    feedback.push(`✓ Moderate keyword coverage (${stats.keywordHits} matches)`);
    score += 14;
  } else {
    warnings.push("Add more role-relevant keywords and technical skills.");
    score -= 12;
  }

  if (sections.skills && stats.keywordHits >= 4) {
    score += 6;
  }

  return { score: clampScore(score), feedback, warnings };
}

function runReadabilityAlgorithm(stats) {
  let score = 60;
  const feedback = [];
  const warnings = [];

  if (stats.averageSentenceLength > 0 && stats.averageSentenceLength <= 24) {
    feedback.push("✓ Sentences are concise and readable");
    score += 18;
  } else if (stats.averageSentenceLength > 24) {
    warnings.push("Use shorter sentences to improve ATS readability.");
    score -= 12;
  }

  if (stats.averageSyllablesPerWord > 0 && stats.averageSyllablesPerWord <= 1.9) {
    feedback.push("✓ Language complexity is ATS-friendly");
    score += 12;
  } else if (stats.averageSyllablesPerWord > 1.9) {
    warnings.push("Use clearer wording and reduce jargon-heavy phrases.");
    score -= 10;
  }

  if (stats.sentenceCount >= 8) {
    score += 6;
  } else {
    score -= 8;
  }

  return { score: clampScore(score), feedback, warnings };
}

function mergeUniqueMessages(...groups) {
  const seen = new Set();
  return groups.flat().filter((message) => {
    const key = message
      .replace(/^✓\s*/, "")
      .replace(/^⚠\s*/, "")
      .toLowerCase();

    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function aggregateScores(results) {
  const weightedScore =
    results.completeness.score * ALGORITHM_WEIGHTS.completeness +
    results.impact.score * ALGORITHM_WEIGHTS.impact +
    results.compatibility.score * ALGORITHM_WEIGHTS.compatibility +
    results.keyword.score * ALGORITHM_WEIGHTS.keyword +
    results.readability.score * ALGORITHM_WEIGHTS.readability;

  const feedback = mergeUniqueMessages(
    results.completeness.feedback,
    results.impact.feedback,
    results.compatibility.feedback,
    results.keyword.feedback,
    results.readability.feedback
  );

  const warnings = mergeUniqueMessages(
    results.completeness.warnings,
    results.impact.warnings,
    results.compatibility.warnings,
    results.keyword.warnings,
    results.readability.warnings
  );

  return {
    score: clampScore(weightedScore),
    feedback: feedback.slice(0, 4),
    warnings: warnings.slice(0, 4),
  };
}

export function calculateATSScore(content) {
  const normalized = getNormalizedText(content);
  if (!normalized) return { score: 0, feedback: [], warnings: [] };

  if (SCORE_CACHE.has(normalized)) {
    return SCORE_CACHE.get(normalized);
  }

  const stats = buildContentStats(normalized);
  const sections = extractSections(normalized);

  const algorithmResults = {
    completeness: runCompletenessAlgorithm(stats, sections),
    impact: runImpactAlgorithm(stats),
    compatibility: runCompatibilityAlgorithm(stats),
    keyword: runKeywordAlgorithm(stats, sections),
    readability: runReadabilityAlgorithm(stats),
  };

  const finalScore = aggregateScores(algorithmResults);

  if (SCORE_CACHE.size >= MAX_CACHE_SIZE) {
    const oldestKey = SCORE_CACHE.keys().next().value;
    SCORE_CACHE.delete(oldestKey);
  }

  SCORE_CACHE.set(normalized, finalScore);
  return finalScore;
}
