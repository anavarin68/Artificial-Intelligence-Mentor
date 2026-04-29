"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
].filter(Boolean);

function humanizeIndustryLabel(industry) {
  if (!industry) return "general";

  return String(industry)
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildContextSummary(context = {}) {
  const lines = [];

  if (context.industryLabel) lines.push(`Industry focus: ${context.industryLabel}`);
  if (context.subIndustry) lines.push(`Specialization: ${context.subIndustry}`);
  if (context.careerGoal) lines.push(`Career goal: ${context.careerGoal}`);
  if (context.seniorityLevel) lines.push(`Seniority: ${context.seniorityLevel}`);
  if (context.workMode) lines.push(`Work mode: ${context.workMode}`);
  if (context.locationPreference) lines.push(`Location preference: ${context.locationPreference}`);
  if (context.targetSalary) lines.push(`Target salary: ${context.targetSalary}`);
  if (Array.isArray(context.skills) && context.skills.length) {
    lines.push(`Skills: ${context.skills.join(", ")}`);
  }

  return lines.join("\n");
}

function parseCareerPreferencesFromBio(bio) {
  const preferences = {};

  for (const line of String(bio || "").split("\n")) {
    const trimmedLine = line.trim();

    if (!trimmedLine.toLowerCase().startsWith("career preferences:")) continue;

    const preferenceText = trimmedLine.replace(/^career preferences:\s*/i, "");
    for (const item of preferenceText.split("|").map((value) => value.trim())) {
      const [label, ...rest] = item.split(":");
      const value = rest.join(":").trim();

      switch ((label || "").trim().toLowerCase()) {
        case "goal":
          preferences.careerGoal = value;
          break;
        case "seniority":
          preferences.seniorityLevel = value;
          break;
        case "work mode":
          preferences.workMode = value;
          break;
        case "location":
          preferences.locationPreference = value;
          break;
        case "target salary":
          preferences.targetSalary = value;
          break;
        case "ai focus":
          preferences.aiFocus = value;
          break;
        default:
          break;
      }
    }
  }

  return preferences;
}

function buildProfile(user) {
  const profilePreferences = parseCareerPreferencesFromBio(user.bio);

  return {
    industry: user.industry || "general",
    industryLabel: humanizeIndustryLabel(user.industry),
    experience: user.experience ?? null,
    skills: Array.isArray(user.skills) ? user.skills : [],
    bio: user.bio || "",
    ...profilePreferences,
  };
}

function createRoleCluster(title) {
  const normalizedTitle = String(title || "").toLowerCase();

  if (/(lead|principal|director|head|vp|manager|architect)/.test(normalizedTitle)) {
    return "Leadership";
  }

  if (/(senior|sr\.|staff|specialist|consultant)/.test(normalizedTitle)) {
    return "Senior";
  }

  if (/(junior|jr\.|entry|associate|analyst)/.test(normalizedTitle)) {
    return "Entry";
  }

  return "Mid";
}

function buildEnhancements(insights, profile, sourceMode) {
  const skillSet = new Set(profile.skills.map((skill) => skill.toLowerCase()));
  const requiredSkills = (insights.topSkills || []).slice(0, 8);
  const skillGaps = requiredSkills.filter(
    (skill) => !skillSet.has(String(skill).toLowerCase())
  );
  const skillGapCoverage = requiredSkills.length
    ? Math.round(((requiredSkills.length - skillGaps.length) / requiredSkills.length) * 100)
    : 0;

  const roleClusters = {
    Entry: [],
    Mid: [],
    Senior: [],
    Leadership: [],
  };

  for (const range of insights.salaryRanges || []) {
    const cluster = createRoleCluster(range.role);
    if (!roleClusters[cluster]) continue;
    roleClusters[cluster].push(range);
  }

  const clusterSummary = Object.entries(roleClusters).map(([cluster, roles]) => ({
    cluster,
    roleCount: roles.length,
    medianSalary:
      roles.length > 0
        ? Math.round(roles.reduce((total, item) => total + Number(item.median || 0), 0) / roles.length)
        : 0,
    topRole: roles[0]?.role || null,
  }));

  const comparisonLevels = clusterSummary.filter((item) => item.roleCount > 0);
  const comparisonMode = comparisonLevels.length >= 2
    ? {
        current: comparisonLevels[0],
        next: comparisonLevels[Math.min(1, comparisonLevels.length - 1)],
        growthBetweenLevels:
          comparisonLevels.length >= 2 && comparisonLevels[0].medianSalary
            ? Math.round(
                ((comparisonLevels[1].medianSalary - comparisonLevels[0].medianSalary) /
                  comparisonLevels[0].medianSalary) *
                  100
              )
            : 0,
      }
    : null;

  const confidenceFactors = [
    Math.min(25, (insights.salaryRanges || []).length * 4),
    Math.min(20, (insights.topSkills || []).length * 3),
    Math.min(20, (insights.keyTrends || []).length * 3),
    profile.experience !== null ? 10 : 0,
    profile.skills.length ? 10 : 0,
    profile.careerGoal ? 5 : 0,
    profile.locationPreference ? 5 : 0,
    sourceMode === "ai" ? 5 : 0,
  ];

  const confidenceScore = Math.max(
    35,
    Math.min(95, confidenceFactors.reduce((total, value) => total + value, 0))
  );

  const trendDirection =
    Number(insights.growthRate || 0) >= 6
      ? "Accelerating"
      : Number(insights.growthRate || 0) >= 3
        ? "Stable growth"
        : Number(insights.growthRate || 0) >= 0
          ? "Cautious growth"
          : "Softening";

  const alerts = [];
  if (skillGaps.length >= 3) {
    alerts.push("You have several clear skill gaps to close before applying broadly.");
  }
  if (Number(insights.growthRate || 0) >= 7 && (insights.demandLevel || "").toLowerCase() === "high") {
    alerts.push("This market is moving quickly. Apply sooner rather than later.");
  }
  if ((insights.marketOutlook || "").toLowerCase() === "negative") {
    alerts.push("The market outlook is cautious. Focus on the strongest role clusters first.");
  }

  const actionPlan = [
    skillGaps[0]
      ? `Add ${skillGaps[0]} to your resume and project portfolio.`
      : `Highlight your strongest skills in the first two resume bullets.`,
    profile.careerGoal
      ? `Align your application strategy with your goal: ${profile.careerGoal}.`
      : `Pick a target role so we can personalize your next steps more precisely.`,
    comparisonMode
      ? `Aim for the ${comparisonMode.next.cluster} level if you're currently positioned around ${comparisonMode.current.cluster}.`
      : `Compare a couple of salary bands before applying to narrow your target jobs.`,
  ];

  return {
    confidenceScore,
    trendDirection,
    skillGaps,
    skillGapCoverage,
    roleClusters: clusterSummary,
    comparisonMode,
    alerts,
    actionPlan,
    transparency: {
      mode: sourceMode,
      label:
        sourceMode === "cached"
          ? "Loaded from saved industry insights"
          : sourceMode === "fallback"
            ? "Generated from fallback market heuristics"
            : "Generated from the AI model",
    },
  };
}

function buildFallbackInsights(industry, skills = []) {
  const normalizedIndustry = humanizeIndustryLabel(industry);
  const normalizedSkills = Array.isArray(skills) ? skills.slice(0, 5) : [];

  return {
    salaryRanges: [
      {
        role: `${normalizedIndustry} Specialist`,
        min: 55000,
        max: 90000,
        median: 72000,
        location: "Remote / US",
      },
      {
        role: `${normalizedIndustry} Analyst`,
        min: 60000,
        max: 100000,
        median: 79000,
        location: "Remote / US",
      },
      {
        role: `${normalizedIndustry} Manager`,
        min: 85000,
        max: 140000,
        median: 110000,
        location: "Remote / US",
      },
      {
        role: `${normalizedIndustry} Engineer`,
        min: 90000,
        max: 160000,
        median: 125000,
        location: "Remote / US",
      },
      {
        role: `${normalizedIndustry} Lead`,
        min: 110000,
        max: 180000,
        median: 145000,
        location: "Remote / US",
      },
    ],
    growthRate: 4.2,
    demandLevel: "Medium",
    topSkills: normalizedSkills.length
      ? normalizedSkills
      : ["Communication", "Problem Solving", "Analysis", "Leadership", "Collaboration"],
    marketOutlook: "Neutral",
    keyTrends: [
      "AI adoption",
      "Automation",
      "Remote collaboration",
      "Measurable outcomes",
    ],
    recommendedSkills: normalizedSkills.length
      ? normalizedSkills
      : ["Data Analysis", "AI Literacy", "Stakeholder Communication", "Project Management"],
  };
}

export const generateAIInsights = async (industry, context = {}) => {
  const readableIndustry = context.industryLabel || humanizeIndustryLabel(industry);
  const profileContext = buildContextSummary({ ...context, industryLabel: readableIndustry });

  const prompt = `
    Analyze the current state of the ${readableIndustry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations.
    Tailor the recommendations to this profile context when available:

    ${profileContext || "No additional profile context provided."}

    Return insights that are practical for someone with this background and career direction.

    JSON format:
    {
      "salaryRanges": [
        { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
      ],
      "growthRate": number,
      "demandLevel": "High" | "Medium" | "Low",
      "topSkills": ["skill1", "skill2"],
      "marketOutlook": "Positive" | "Neutral" | "Negative",
      "keyTrends": ["trend1", "trend2"],
      "recommendedSkills": ["skill1", "skill2"]
    }

    IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
    Include at least 5 common roles for salary ranges.
    Growth rate should be a percentage.
    Include at least 5 skills and trends.
  `;

  let lastError;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

      return JSON.parse(cleanedText);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Failed to generate industry insights");
};

export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");

  const industry = user.industry || "general";
  const profile = buildProfile(user);

  if (!user.industryInsight) {
    let insights;
    let sourceMode = "ai";

    try {
      insights = await generateAIInsights(industry, profile);
    } catch (error) {
      console.error("Falling back to default industry insights:", error);
      insights = buildFallbackInsights(industry);
      sourceMode = "fallback";
    }

    const industryInsight = await db.industryInsight.create({
      data: {
        industry,
        ...insights,
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      ...industryInsight,
      profile,
      enhancements: buildEnhancements(industryInsight, profile, sourceMode),
    };
  }

  return {
    ...user.industryInsight,
    profile,
    enhancements: buildEnhancements(user.industryInsight, profile, "cached"),
  };
}