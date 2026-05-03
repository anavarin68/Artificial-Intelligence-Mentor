import { z } from "zod";

export const onboardingSchema = z.object({
  industry: z.string({
    required_error: "Please select an industry",
  }),
  subIndustry: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
  bio: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().max(500).optional()
  ),
  experience: z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) return undefined;
      const parsedValue = typeof value === "string" ? Number(value) : value;
      return Number.isNaN(parsedValue) ? undefined : parsedValue;
    },
    z
      .number()
      .min(0, "Experience must be at least 0 years")
      .max(50, "Experience cannot exceed 50 years")
      .optional()
  ),
  skills: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;

      const parsedSkills = value
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      return parsedSkills.length ? parsedSkills : undefined;
    },
    z.array(z.string()).optional()
  ),
  careerGoal: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
  seniorityLevel: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
  workMode: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
  locationPreference: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
  targetSalary: z.preprocess(
    (value) => (typeof value === "string" ? value.trim() || undefined : value),
    z.string().optional()
  ),
});

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  mobile: z.string().regex(/^\d{0,10}$/, "Mobile number can contain up to 10 digits").optional(),
  location: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
});

export const entrySchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    organization: z.string().min(1, "Organization is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
    description: z.string().min(1, "Description is required"),
    current: z.boolean().default(false),
  })
  .refine(
    (data) => {
      if (!data.current && !data.endDate) {
        return false;
      }
      return true;
    },
    {
      message: "End date is required unless this is your current position",
      path: ["endDate"],
    }
  );

export const resumeSchema = z.object({
  contactInfo: contactSchema,
  summary: z.string().min(1, "Professional summary is required"),
  skills: z.string().min(1, "Skills are required"),
  experience: z.array(entrySchema),
  education: z.array(entrySchema),
  projects: z.array(entrySchema),
});

export const coverLetterSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  jobDescription: z.string().min(1, "Job description is required"),
});
