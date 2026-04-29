"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from "next/cache";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
].filter(Boolean);

async function generateTextWithFallback(prompt) {
  let lastError;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("AI generation failed");
}

function buildHeuristicImprovement(current, type) {
  const clean = (current || "").trim().replace(/\s+/g, " ");
  if (/summary/i.test(type || "")) {
    const summaryText = clean || "Results-driven professional focused on delivering measurable outcomes and thoughtful collaboration.";
    return summaryText.endsWith(".") ? summaryText : `${summaryText}.`;
  }

  const startsWithVerb = /^(Led|Built|Developed|Designed|Implemented|Created|Optimized|Improved|Managed|Delivered|Automated|Analyzed|Collaborated)\b/i.test(
    clean
  );
  const base = startsWithVerb ? clean : `Developed ${clean}`;
  const period = /[.!?]$/.test(base) ? "" : ".";

  return `${base}${period} Delivered measurable outcomes through efficient execution, quality-focused collaboration, and continuous improvement in ${type}.`;
}

function buildHeuristicSummary({ summary, skills, experience, projects, industry }) {
  const primarySkills = (skills || "")
    .split(/\n|,/) 
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, 4);

  const recentExperience = Array.isArray(experience) && experience.length ? experience[0] : null;
  const recentProject = Array.isArray(projects) && projects.length ? projects[0] : null;

  if (summary?.trim()) {
    return buildHeuristicImprovement(summary, "professional summary");
  }

  const fragments = [];

  if (recentExperience?.title) {
    fragments.push(`Results-driven ${recentExperience.title}`);
  } else {
    fragments.push(`Results-driven ${industry || "professional"}`);
  }

  if (primarySkills.length) {
    fragments.push(`skilled in ${primarySkills.join(", ")}`);
  }

  if (recentProject?.title) {
    fragments.push(`with experience delivering ${recentProject.title}`);
  }

  return `${fragments.join(", ")}. Focused on delivering measurable outcomes, clear communication, and continuous improvement.`;
}

function buildSummaryPrompt({ user, summary, skills, experience, education, projects, contactInfo }) {
  const sections = [
    `Industry: ${user.industry || "Unknown"}`,
    `Contact: ${JSON.stringify(contactInfo || {})}`,
    `Experience: ${JSON.stringify(experience || [])}`,
    `Education: ${JSON.stringify(education || [])}`,
    `Projects: ${JSON.stringify(projects || [])}`,
    `Skills: ${skills || ""}`,
    `Current summary: ${summary || ""}`,
  ];

  return `
    As an expert resume writer, write a professional summary for a ${user.industry || "professional"} resume.
    Use the user's resume context below to create a concise, ATS-friendly summary in 2-4 sentences.
    Keep it specific, impactful, and aligned with the user's experience and skills.
    If the user already has a summary, improve it without changing the intent.

    Resume context:
    ${sections.join("\n")}

    Requirements:
    1. Write in paragraph form, not bullets
    2. Highlight seniority, core skills, and measurable impact where possible
    3. Mention relevant technologies or competencies from the resume context
    4. Avoid vague filler and generic buzzwords
    5. Return only the summary text with no labels or explanations
  `;
}

export async function saveResume(content) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const resume = await db.resume.upsert({
      where: {
        userId: user.id,
      },
      update: {
        content,
      },
      create: {
        userId: user.id,
        content,
      },
    });

    revalidatePath("/resume");
    return resume;
  } catch (error) {
    console.error("Error saving resume:", error);
    throw new Error("Failed to save resume");
  }
}

export async function getResume() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.resume.findUnique({
    where: {
      userId: user.id,
    },
  });
}

export async function improveWithAI({ current, type }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");

  if (!current || !current.trim()) {
    throw new Error("Please provide content to improve");
  }

  // Special handling for professional summary
  if (type === "summary") {
    const userSkills = (user.skills || []).slice(0, 6).join(", ");
    const yearsOfExp = user.experience || 0;
    const userBio = user.bio || "";
    
    const prompt = `
      As an expert resume writer, create a professional summary for a ${user.industry || "professional"} with the following details:
      
      User Details:
      - Years of Experience: ${yearsOfExp}
      - Key Skills: ${userSkills || "Not specified"}
      - Bio/Background: ${userBio || "Not provided"}
      - Current Summary: "${current}"
      
      Your Task:
      Create a professional summary in 30-40 words following this structure:
      
      Format:
      [Education/Experience Level] with practical experience in [Key Technologies/Skills] through [Experience Context]. Interested in [Career Goal/Interest].
      
      Example:
      "Computer Science undergraduate with practical experience in Java, Spring Boot, RESTful APIs, and MySQL through academic projects and internship. Interested in applying technical skills to real-world software development challenges."
      
      Requirements:
      1. Start with education level or experience descriptor
      2. List 3-4 specific technologies or skills
      3. Mention experience context (internship, projects, work, etc.)
      4. End with career interest or goal
      5. Write naturally, not robotic
      6. Keep it 30-40 words exactly
      
      IMPORTANT: Return ONLY the summary text. No explanations, no labels, no word count markers, no additional text.
    `;

    try {
      const result = await generateTextWithFallback(prompt);
      if (!result || !result.trim()) {
        throw new Error("AI generation returned empty result");
      }
      
      const cleanedResult = result.trim()
        .replace(/^["']|["']$/g, "") // Remove surrounding quotes
        .replace(/\([\d]+-[\d]+ words?\)/gi, "") // Remove word count markers
        .replace(/Summary:|Professional Summary:|^[-*]\s*/gi, "") // Remove labels
        .trim();
      
      return cleanedResult;
    } catch (error) {
      console.error(
        "Error improving content with AI, using heuristic improvement:",
        error
      );
      
      // Heuristic fallback that respects the format
      const topSkills = userSkills.split(",").slice(0, 3).join(", ").trim();
      let educationLevel = "Professional";
      
      if (yearsOfExp === 0) {
        educationLevel = "Recent graduate";
      } else if (yearsOfExp < 2) {
        educationLevel = "Early-career professional";
      } else if (yearsOfExp < 5) {
        educationLevel = `${user.industry || "Professional"} with ${yearsOfExp}+ years experience`;
      }
      
      const experienceContext = yearsOfExp === 0 ? "academic projects and internships" : "professional experience";
      const careerGoal = "focused on delivering impactful solutions and driving innovation";
      
      const heuristic = `${educationLevel} with practical experience in ${topSkills} through ${experienceContext}. ${careerGoal}.`;
      
      if (!heuristic) {
        throw new Error("Failed to generate improvement");
      }
      return heuristic;
    }
  }

  // Default handling for other types
  const prompt = `
    As an expert resume writer, improve the following ${type} description for a ${user.industry} professional.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"

    Requirements:
    1. Use action verbs
    2. Include metrics and results where possible
    3. Highlight relevant technical skills
    4. Keep it concise but detailed
    5. Focus on achievements over responsibilities
    6. Use industry-specific keywords
    
    Format the response as a single paragraph without any additional text or explanations.
  `;

  try {
    const result = await generateTextWithFallback(prompt);
    if (!result || !result.trim()) {
      throw new Error("AI generation returned empty result");
    }
    return result;
  } catch (error) {
    console.error(
      "Error improving content with AI, using heuristic improvement:",
      error
    );
    const heuristic = buildHeuristicImprovement(current, type);
    if (!heuristic) {
      throw new Error("Failed to generate improvement");
    }
    return heuristic;
  }
}

export async function generateSummary({ summary, skills, experience, education, projects, contactInfo }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const prompt = buildSummaryPrompt({
    user,
    summary,
    skills,
    experience,
    education,
    projects,
    contactInfo,
  });

  try {
    const result = await generateTextWithFallback(prompt);
    if (!result || !result.trim()) {
      throw new Error("AI generation returned empty result");
    }
    return result;
  } catch (error) {
    console.error("Error generating summary with AI, using heuristic summary:", error);
    const heuristic = buildHeuristicSummary({
      summary,
      skills,
      experience,
      projects,
      industry: user.industry,
    });
    if (!heuristic) {
      throw new Error("Failed to generate summary");
    }
    return heuristic;
  }
}

export async function generateBulletPoints({ description, type }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!description?.trim()) {
    throw new Error("Description cannot be empty");
  }

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const prompt = `
    Convert the following ${type} description into 3-5 concise, impactful bullet points for a resume.
    Each bullet should start with an action verb and highlight measurable outcomes where possible.
    
    Description: "${description}"
    
    Return ONLY the bullet points, one per line, prefixed with "- " (markdown format).
    No additional text or explanation.
  `;

  try {
    const result = await generateTextWithFallback(prompt);
    return result
      .split("\n")
      .filter((line) => line.trim().startsWith("-"))
      .map((line) => line.replace(/^-\s*/, "").trim())
      .filter(Boolean);
  } catch (error) {
    console.error("Error generating bullet points:", error);
    return [
      `Led initiatives to improve ${type.toLowerCase()} outcomes`,
      `Delivered measurable results through strategic execution`,
      `Collaborated with teams to drive continuous improvement`,
    ];
  }
}
