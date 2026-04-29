"use server";

import { db } from "@/lib/prisma";
import { auth, currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "./dashboard";

function getFallbackInsights(industry, skills = []) {
  const normalizedSkills = Array.isArray(skills) ? skills.slice(0, 5) : [];

  return {
    salaryRanges: [
      {
        role: `${industry} Specialist`,
        min: 50000,
        max: 90000,
        median: 70000,
        location: "Global",
      },
      {
        role: `${industry} Analyst`,
        min: 60000,
        max: 100000,
        median: 79000,
        location: "Global",
      },
      {
        role: `${industry} Manager`,
        min: 85000,
        max: 140000,
        median: 110000,
        location: "Global",
      },
      {
        role: `${industry} Engineer`,
        min: 90000,
        max: 160000,
        median: 125000,
        location: "Global",
      },
      {
        role: `${industry} Lead`,
        min: 110000,
        max: 180000,
        median: 145000,
        location: "Global",
      },
    ],
    growthRate: 4.2,
    demandLevel: "Medium",
    topSkills: normalizedSkills.length
      ? normalizedSkills
      : ["Communication", "Problem Solving", "Adaptability", "Analysis", "Collaboration"],
    marketOutlook: "Neutral",
    keyTrends: ["AI adoption", "Automation", "Remote collaboration", "Measurable outcomes"],
    recommendedSkills: normalizedSkills.length
      ? normalizedSkills
      : ["Data Literacy", "Critical Thinking", "Domain Expertise", "Stakeholder Communication"],
  };
}

function buildBioWithPreferences(bio, preferences) {
  const notes = [];

  if (preferences.careerGoal) notes.push(`Goal: ${preferences.careerGoal}`);
  if (preferences.seniorityLevel) notes.push(`Seniority: ${preferences.seniorityLevel}`);
  if (preferences.workMode) notes.push(`Work mode: ${preferences.workMode}`);
  if (preferences.locationPreference) notes.push(`Location: ${preferences.locationPreference}`);
  if (preferences.targetSalary) notes.push(`Target salary: ${preferences.targetSalary}`);

  const enabledAiTools = [];
  if (preferences.aiPreferences?.resumeSummary) enabledAiTools.push("resume summary");
  if (preferences.aiPreferences?.coverLetter) enabledAiTools.push("cover letter");
  if (preferences.aiPreferences?.interviewPrep) enabledAiTools.push("interview prep");

  if (enabledAiTools.length) {
    notes.push(`AI focus: ${enabledAiTools.join(", ")}`);
  }

  const sections = [];

  if (bio?.trim()) sections.push(bio.trim());
  if (notes.length) sections.push(`Career preferences: ${notes.join(" | ")}`);

  return sections.join("\n\n");
}

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const formattedIndustry = data.subIndustry
    ? `${data.industry}-${data.subIndustry.toLowerCase().replace(/ /g, "-")}`
    : data.industry;
  const readableIndustry = data.industryLabel || data.industry;
  const parsedSkills = Array.isArray(data.skills)
    ? data.skills
    : typeof data.skills === "string"
      ? data.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      : [];
  const bio = buildBioWithPreferences(data.bio, data);

  try {
    // Start a transaction to handle both operations
    const result = await db.$transaction(
      async (tx) => {
        // First check if industry exists
        let industryInsight = await tx.industryInsight.findUnique({
          where: {
            industry: formattedIndustry,
          },
        });

        // If industry doesn't exist, create it with default values
        if (!industryInsight) {
          let insights;

          try {
            insights = await generateAIInsights(readableIndustry, {
              industryLabel: data.industryLabel,
              subIndustry: data.subIndustry,
              careerGoal: data.careerGoal,
              seniorityLevel: data.seniorityLevel,
              workMode: data.workMode,
              locationPreference: data.locationPreference,
              targetSalary: data.targetSalary,
              skills: parsedSkills,
            });
          } catch (error) {
            console.error(
              "AI insight generation failed, using fallback insights:",
              error?.message || error
            );
            insights = getFallbackInsights(readableIndustry, parsedSkills);
          }

          industryInsight = await tx.industryInsight.create({
            data: {
              industry: formattedIndustry,
              ...insights,
              nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
          });
        }

        // Now update the user
        const updatedUser = await tx.user.update({
          where: {
            id: user.id,
          },
          data: {
            industry: formattedIndustry,
            experience: data.experience,
            bio: bio || data.bio,
            skills: parsedSkills.length ? parsedSkills : undefined,
          },
        });

        return { updatedUser, industryInsight };
      },
      {
        timeout: 10000, // default: 5000
      }
    );

    revalidatePath("/onboarding");
    revalidatePath("/dashboard");
    revalidatePath("/");
    return {
      success: true,
      user: result.updatedUser,
    };
  } catch (error) {
    console.error("Error updating user and industry:", error?.message || error);
    throw new Error("Failed to update profile");
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    // Check if user exists, if not create them
    let user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) {
      // Get Clerk user info to create new user
      const clerkUser = await auth();
      const clerkUserData = await currentUser();
      
      if (!clerkUserData) throw new Error("Could not fetch user data");

      const name = `${clerkUserData.firstName} ${clerkUserData.lastName}`;

      user = await db.user.create({
        data: {
          clerkUserId: userId,
          name,
          imageUrl: clerkUserData.imageUrl,
          email: clerkUserData.emailAddresses[0].emailAddress,
        },
      });
    }

    return {
      isOnboarded: !!user?.industry,
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error("Failed to check onboarding status");
  }
}
