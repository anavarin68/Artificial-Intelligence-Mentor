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

function getCandidateName(user) {
  return user?.name?.trim() || "Candidate";
}

function buildCoverLetterPrompt(data, user, additionalInstruction = "") {
  const refinementSection = additionalInstruction?.trim()
    ? `\n    Additional refinement request:\n    ${additionalInstruction.trim()}\n    `
    : "";

  const candidateName = getCandidateName(user);

  return `
    Write a professional cover letter for a ${data.jobTitle} position at ${
    data.companyName
  }.
    
    About the candidate:
    - Name: ${candidateName}
    - Industry: ${user.industry}
    - Years of Experience: ${user.experience}
    - Skills: ${user.skills?.join(", ")}
    - Professional Background: ${user.bio}
    
    Job Description:
    ${data.jobDescription}
    ${refinementSection}
    Requirements:
    1. Use a professional, enthusiastic tone
    2. Highlight relevant skills and experience
    3. Show understanding of the company's needs
    4. Keep it concise (max 400 words)
    5. Use proper business letter formatting in markdown
    6. Include specific examples of achievements
    7. Relate candidate's background to job requirements
    8. Sign the letter with candidate name: ${candidateName}
    
    Format the letter in markdown.
  `;
}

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

function buildFallbackCoverLetter(data, user) {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const skills = user.skills?.length ? user.skills.join(", ") : "relevant skills";
  const candidateName = getCandidateName(user);

  return `# Cover Letter\n\n${today}\n\nDear Hiring Manager,\n\nI am excited to apply for the ${data.jobTitle} position at ${data.companyName}. With ${user.experience} years of experience in ${user.industry}, I have developed strong capabilities in ${skills} and a track record of delivering practical, high-impact results.\n\nIn my recent work, I have consistently translated business needs into well-executed outcomes through clear communication, problem solving, and attention to quality. My background in ${user.industry} and experience with ${skills} align well with the responsibilities outlined in your job description.\n\nI am particularly interested in this opportunity at ${data.companyName} because it reflects the kind of challenges where I can contribute immediately while continuing to grow. I would welcome the opportunity to discuss how my background can support your team’s goals.\n\nThank you for your time and consideration.\n\nSincerely,\n${candidateName}\n`;
}

export async function generateCoverLetter(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const prompt = buildCoverLetterPrompt(data, user);

  try {
    let content;

    try {
      content = await generateTextWithFallback(prompt);
    } catch (error) {
      console.error(
        "Error generating cover letter with AI, using fallback template:",
        error
      );
      content = buildFallbackCoverLetter(data, user);
    }

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: user.id,
      },
    });

    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error);
    throw new Error("Failed to generate cover letter");
  }
}

export async function regenerateCoverLetter({ id, instruction = "" }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const existing = await db.coverLetter.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!existing) throw new Error("Cover letter not found");

  const prompt = buildCoverLetterPrompt(
    {
      companyName: existing.companyName,
      jobTitle: existing.jobTitle,
      jobDescription: existing.jobDescription,
    },
    user,
    instruction
  );

  let content;

  try {
    content = await generateTextWithFallback(prompt);
  } catch (error) {
    console.error("Error regenerating cover letter with AI:", error);
    content = buildFallbackCoverLetter(existing, user);
  }

  const updated = await db.coverLetter.update({
    where: { id: existing.id },
    data: {
      content,
      status: "completed",
      updatedAt: new Date(),
    },
  });

  return updated;
}

export async function updateCoverLetterContent({ id, content }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!content || !content.trim()) {
    throw new Error("Content cannot be empty");
  }

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const existing = await db.coverLetter.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!existing) throw new Error("Cover letter not found");

  return await db.coverLetter.update({
    where: { id: existing.id },
    data: {
      content: content.trim(),
      status: "completed",
      updatedAt: new Date(),
    },
  });
}

export async function getCoverLetters() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findUnique({
    where: {
      id,
      userId: user.id,
    },
  });
}

export async function deleteCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.delete({
    where: {
      id,
      userId: user.id,
    },
  });
}
