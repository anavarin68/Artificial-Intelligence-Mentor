"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
  Target,
  WandSparkles,
  ShieldCheck,
  Lightbulb,
} from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import useFetch from "@/hooks/use-fetch";
import { onboardingSchema } from "@/app/lib/schema";
import { updateUser } from "@/actions/user";
import { InlineLoadingSpinner } from "@/components/ui/loading-spinner";

const STEPS = [
  {
    id: "basics",
    title: "Basics",
    description: "Choose your industry and the level you are starting from.",
  },
  {
    id: "preferences",
    title: "Preferences",
    description: "Add optional details so the product can personalize itself.",
  },
  {
    id: "review",
    title: "Review",
    description: "Confirm what we captured before finishing the setup.",
  },
];

const CAREER_GOALS = [
  "First job",
  "Career switch",
  "Promotion",
  "Senior role",
  "Leadership path",
  "Freelance or contract",
];

const SENIORITY_LEVELS = [
  "Student / Entry level",
  "Junior",
  "Mid level",
  "Senior",
  "Lead / Manager",
  "Executive",
];

const WORK_MODES = ["Remote", "Hybrid", "On-site", "Flexible"];

const SKILL_SUGGESTIONS = {
  tech: ["JavaScript", "Python", "System Design", "React", "SQL", "Cloud"],
  finance: ["Excel", "Financial Modeling", "Risk Analysis", "Reporting", "SQL", "Stakeholder Management"],
  healthcare: ["Patient Care", "Data Analysis", "Compliance", "Documentation", "Research", "Communication"],
  manufacturing: ["Process Improvement", "Quality Control", "Lean", "Operations", "Safety", "Analytics"],
  retail: ["Customer Experience", "Merchandising", "Sales Analytics", "Inventory", "CRM", "Operations"],
  media: ["Content Strategy", "Editing", "Analytics", "Branding", "Campaigns", "Storytelling"],
  education: ["Curriculum Design", "Instructional Design", "Assessment", "Communication", "Learning Tools", "Research"],
  energy: ["Sustainability", "Project Management", "Safety", "Compliance", "Operations", "Analytics"],
  consulting: ["Problem Solving", "Slide Writing", "Analysis", "Client Management", "Research", "Operations"],
  telecom: ["Networks", "Troubleshooting", "Cloud", "Security", "Project Management", "Analytics"],
  transportation: ["Supply Chain", "Logistics", "Planning", "Operations", "Analytics", "Compliance"],
  agriculture: ["Research", "Operations", "Data Analysis", "Sustainability", "Project Management", "Communication"],
  construction: ["Project Coordination", "Budgeting", "Safety", "Scheduling", "Compliance", "Operations"],
  hospitality: ["Customer Service", "Operations", "Reservations", "Sales", "Communication", "Leadership"],
  general: ["Communication", "Problem Solving", "Adaptability", "Collaboration", "Analysis", "Ownership"],
};

const DEFAULT_SKILLS = SKILL_SUGGESTIONS.general;

const AI_FOCUS_OPTIONS = [
  {
    key: "resumeSummary",
    title: "Resume summary",
    description: "Generate stronger summaries and job-ready headlines.",
  },
  {
    key: "coverLetter",
    title: "Cover letter",
    description: "Shape the tone and angle of future cover letters.",
  },
  {
    key: "interviewPrep",
    title: "Interview prep",
    description: "Tailor mock interview questions to your goals.",
  },
];

function parseSkills(value) {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map((skill) => skill.trim()).filter(Boolean);
  }

  if (typeof value !== "string") return [];

  return value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function joinSkills(skills) {
  return skills.filter(Boolean).join(", ");
}

function toSafeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function buildBioSnapshot(values, aiPreferences) {
  const personalNotes = [];

  if (values.careerGoal) personalNotes.push(`Goal: ${values.careerGoal}`);
  if (values.seniorityLevel) personalNotes.push(`Seniority: ${values.seniorityLevel}`);
  if (values.workMode) personalNotes.push(`Work mode: ${values.workMode}`);
  if (values.locationPreference) personalNotes.push(`Location: ${values.locationPreference}`);
  if (values.targetSalary) personalNotes.push(`Target salary: ${values.targetSalary}`);

  const enabledTools = AI_FOCUS_OPTIONS.filter((option) => aiPreferences[option.key])
    .map((option) => option.title.toLowerCase());

  if (enabledTools.length) {
    personalNotes.push(`AI focus: ${enabledTools.join(", ")}`);
  }

  const sections = [];

  if (values.bio?.trim()) {
    sections.push(values.bio.trim());
  }

  if (personalNotes.length) {
    sections.push(`Career preferences: ${personalNotes.join(" | ")}`);
  }

  return sections.join("\n\n");
}

function getSkillSuggestions(industryId, subIndustry) {
  const baseSkills = SKILL_SUGGESTIONS[industryId] || DEFAULT_SKILLS;
  const specialty = toSafeText(subIndustry).toLowerCase();
  const extras = [];

  if (/data|analytics|science/.test(specialty)) extras.push("SQL", "Statistics", "Tableau");
  if (/ai|machine|ml|automation/.test(specialty)) extras.push("Machine Learning", "Prompting", "Model Evaluation");
  if (/cloud|infra|platform/.test(specialty)) extras.push("AWS", "Azure", "DevOps");
  if (/security|cyber/.test(specialty)) extras.push("Threat Modeling", "Incident Response", "Security Audits");
  if (/product/.test(specialty)) extras.push("Roadmapping", "User Research", "Prioritization");
  if (/design/.test(specialty)) extras.push("Figma", "Design Systems", "Prototyping");
  if (/management|lead|manager|strategy/.test(specialty)) extras.push("Stakeholder Management", "Planning", "Execution");

  return [...new Set([...baseSkills, ...extras])].slice(0, 8);
}

function getCompletionScore(values, aiPreferences) {
  const completionFields = [
    values.industry,
    values.subIndustry,
    values.experience,
    values.bio,
    values.careerGoal,
    values.seniorityLevel,
    values.workMode,
    values.locationPreference,
    values.targetSalary,
    parseSkills(values.skills).length,
    aiPreferences.resumeSummary,
    aiPreferences.coverLetter,
    aiPreferences.interviewPrep,
  ];

  const filledCount = completionFields.filter(Boolean).length;
  return Math.round((filledCount / completionFields.length) * 100);
}

export default function OnboardingForm({ industries }) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [aiPreferences, setAiPreferences] = useState({
    resumeSummary: true,
    coverLetter: true,
    interviewPrep: true,
  });

  const {
    loading: updateLoading,
    fn: updateUserFn,
    data: updateResult,
  } = useFetch(updateUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      industry: "",
      subIndustry: "",
      bio: "",
      experience: "",
      skills: "",
      careerGoal: "",
      seniorityLevel: "",
      workMode: "",
      locationPreference: "",
      targetSalary: "",
    },
  });

  const values = watch();

  const selectedIndustry = useMemo(
    () => industries.find((industry) => industry.id === values.industry),
    [industries, values.industry]
  );

  const skillSuggestions = useMemo(
    () => getSkillSuggestions(values.industry, values.subIndustry),
    [values.industry, values.subIndustry]
  );

  const selectedSkills = useMemo(() => parseSkills(values.skills), [values.skills]);

  const profileCompletion = useMemo(
    () => getCompletionScore(values, aiPreferences),
    [values, aiPreferences]
  );

  const personalizedPreview = useMemo(() => {
    const previewItems = [];

    if (selectedIndustry?.name) {
      previewItems.push(`${selectedIndustry.name} career path`);
    }

    if (values.subIndustry) {
      previewItems.push(`specialization in ${values.subIndustry}`);
    }

    if (values.careerGoal) {
      previewItems.push(values.careerGoal.toLowerCase());
    }

    if (selectedSkills.length) {
      previewItems.push(`${selectedSkills.length} tracked skills`);
    }

    return previewItems;
  }, [selectedIndustry?.name, values.subIndustry, values.careerGoal, selectedSkills.length]);

  const unlocks = useMemo(
    () => [
      "Personalized resume summaries and ATS recommendations.",
      "Industry insights tailored to your target role and experience.",
      "Interview prompts that reflect your chosen career goal.",
      "Cover letter and profile suggestions based on your preferences.",
    ],
    []
  );

  const goNext = async () => {
    if (currentStep === 0) {
      const isValid = await trigger(["industry"]);
      if (!isValid) return;
    }

    setCurrentStep((step) => Math.min(step + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setCurrentStep((step) => Math.max(step - 1, 0));
  };

  const handleAddSkill = (skill) => {
    const currentSkills = parseSkills(values.skills);

    if (currentSkills.includes(skill)) return;

    setValue("skills", joinSkills([...currentSkills, skill]), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const handleToggleAiPreference = (key) => {
    setAiPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const onSubmit = async (formValues) => {
    try {
      const formattedIndustry = formValues.subIndustry
        ? `${formValues.industry}-${formValues.subIndustry
            .toLowerCase()
            .replace(/ /g, "-")}`
        : formValues.industry;

      await updateUserFn({
        ...formValues,
        industry: formattedIndustry,
        industryLabel: selectedIndustry?.name || formValues.industry,
        skills: parseSkills(formValues.skills),
        bio: buildBioSnapshot(formValues, aiPreferences),
        aiPreferences,
      });
    } catch (error) {
      console.error("Onboarding error:", error);
    }
  };

  useEffect(() => {
    if (updateResult?.success && !updateLoading) {
      toast.success("Profile completed successfully!");
      router.push("/dashboard");
      router.refresh();
    }
  }, [updateResult, updateLoading, router]);

  const currentStepInfo = STEPS[currentStep];

  return (
    <div className="bg-background px-4 py-10">
      <Card className="mx-auto w-full max-w-6xl overflow-hidden border-border/60 bg-background shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <CardContent className="space-y-8 p-6 md:p-8 lg:p-10">
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="w-fit">Onboarding</Badge>
                  <Badge variant="outline" className="w-fit">Optional fields supported</Badge>
                </div>
                <CardTitle className="gradient-title text-4xl md:text-5xl">
                  Complete your profile once. Personalize everything after.
                </CardTitle>
                <CardDescription className="max-w-2xl text-base md:text-lg">
                  Start with your industry and add as much detail as you want. You can finish later and still unlock the dashboard.
                </CardDescription>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>
                    Step {currentStep + 1} of {STEPS.length}: {currentStepInfo.title}
                  </span>
                  <span>{profileCompletion}% complete</span>
                </div>
                <Progress value={profileCompletion} className="h-2" />
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {STEPS.map((step, index) => {
                  const isActive = index === currentStep;
                  const isDone = index < currentStep;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setCurrentStep(index)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        isActive
                          ? "border-primary bg-primary/5"
                          : isDone
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "border-border/60 bg-muted/20"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{step.title}</span>
                        {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : null}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {currentStep === 0 ? (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select
                      value={values.industry || undefined}
                      onValueChange={(value) => {
                        setValue("industry", value, { shouldDirty: true, shouldValidate: true });
                        setValue("subIndustry", "", { shouldDirty: true });
                      }}
                    >
                      <SelectTrigger id="industry">
                        <SelectValue placeholder="Select an industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Industries</SelectLabel>
                          {industries.map((industry) => (
                            <SelectItem key={industry.id} value={industry.id}>
                              {industry.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {errors.industry && (
                      <p className="text-sm text-red-500">{errors.industry.message}</p>
                    )}
                  </div>

                  {values.industry ? (
                    <div className="space-y-2">
                      <Label htmlFor="subIndustry">Specialization <span className="text-muted-foreground">(optional)</span></Label>
                      <Select
                        value={values.subIndustry || undefined}
                        onValueChange={(value) => setValue("subIndustry", value, { shouldDirty: true })}
                      >
                        <SelectTrigger id="subIndustry">
                          <SelectValue placeholder="Select if you want a more specific path" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Specializations</SelectLabel>
                            {selectedIndustry?.subIndustries.map((subIndustry) => (
                              <SelectItem key={subIndustry} value={subIndustry}>
                                {subIndustry}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {errors.subIndustry && (
                        <p className="text-sm text-red-500">{errors.subIndustry.message}</p>
                      )}
                    </div>
                  ) : null}

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="experience">Years of Experience <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="experience"
                        type="number"
                        min="0"
                        max="50"
                        placeholder="Enter years of experience"
                        {...register("experience")}
                      />
                      {errors.experience && (
                        <p className="text-sm text-red-500">{errors.experience.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="locationPreference">Preferred location <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="locationPreference"
                        placeholder="Remote, London, New York, etc."
                        {...register("locationPreference")}
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {currentStep === 1 ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="careerGoal">Career goal <span className="text-muted-foreground">(optional)</span></Label>
                    <Select
                      value={values.careerGoal || undefined}
                      onValueChange={(value) => setValue("careerGoal", value, { shouldDirty: true })}
                    >
                      <SelectTrigger id="careerGoal">
                        <SelectValue placeholder="What are you aiming for right now?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Goals</SelectLabel>
                          {CAREER_GOALS.map((goal) => (
                            <SelectItem key={goal} value={goal}>
                              {goal}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="seniorityLevel">Seniority level <span className="text-muted-foreground">(optional)</span></Label>
                      <Select
                        value={values.seniorityLevel || undefined}
                        onValueChange={(value) => setValue("seniorityLevel", value, { shouldDirty: true })}
                      >
                        <SelectTrigger id="seniorityLevel">
                          <SelectValue placeholder="Select your seniority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Seniority</SelectLabel>
                            {SENIORITY_LEVELS.map((level) => (
                              <SelectItem key={level} value={level}>
                                {level}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="workMode">Work mode <span className="text-muted-foreground">(optional)</span></Label>
                      <Select
                        value={values.workMode || undefined}
                        onValueChange={(value) => setValue("workMode", value, { shouldDirty: true })}
                      >
                        <SelectTrigger id="workMode">
                          <SelectValue placeholder="Remote, hybrid, or on-site" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Work modes</SelectLabel>
                            {WORK_MODES.map((mode) => (
                              <SelectItem key={mode} value={mode}>
                                {mode}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="targetSalary">Target salary <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="targetSalary"
                        placeholder="$80k - $120k"
                        {...register("targetSalary")}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="skills">Skills <span className="text-muted-foreground">(optional, comma separated)</span></Label>
                      <Input
                        id="skills"
                        placeholder="e.g., Python, React, Project Management"
                        {...register("skills")}
                      />
                      <p className="text-sm text-muted-foreground">
                        Click a suggestion below to add it quickly.
                      </p>
                      {errors.skills && (
                        <p className="text-sm text-red-500">{errors.skills.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <Label>Suggested skills</Label>
                      <Badge variant="outline">Based on your selected industry</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skillSuggestions.map((skill) => (
                        <Button
                          key={skill}
                          type="button"
                          variant={selectedSkills.includes(skill) ? "secondary" : "outline"}
                          className="h-9 rounded-full"
                          onClick={() => handleAddSkill(skill)}
                        >
                          {selectedSkills.includes(skill) ? (
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                          ) : (
                            <Sparkles className="mr-2 h-4 w-4" />
                          )}
                          {skill}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Professional bio <span className="text-muted-foreground">(optional)</span></Label>
                    <Textarea
                      id="bio"
                      placeholder="Tell us a little about your background, strengths, and what matters to you..."
                      className="min-h-32"
                      {...register("bio")}
                    />
                    {errors.bio && <p className="text-sm text-red-500">{errors.bio.message}</p>}
                  </div>

                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4">
                    <div className="flex items-start gap-3">
                      <Lightbulb className="mt-0.5 h-5 w-5 text-primary" />
                      <div className="space-y-1">
                        <p className="font-medium">You can finish later</p>
                        <p className="text-sm text-muted-foreground">
                          Everything on this step is optional. Save the basics now and come back later from the dashboard.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {currentStep === 2 ? (
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        <p className="font-medium">Profile review</p>
                      </div>
                      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                        <p><span className="font-medium text-foreground">Industry:</span> {selectedIndustry?.name || "Not selected"}</p>
                        <p><span className="font-medium text-foreground">Specialization:</span> {values.subIndustry || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Experience:</span> {values.experience || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Goal:</span> {values.careerGoal || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Seniority:</span> {values.seniorityLevel || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Work mode:</span> {values.workMode || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Salary:</span> {values.targetSalary || "Optional"}</p>
                        <p><span className="font-medium text-foreground">Skills:</span> {selectedSkills.length ? selectedSkills.join(", ") : "Optional"}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <p className="font-medium">AI preferences</p>
                      </div>
                      <div className="mt-3 space-y-2">
                        {AI_FOCUS_OPTIONS.map((option) => {
                          const isEnabled = aiPreferences[option.key];

                          return (
                            <button
                              key={option.key}
                              type="button"
                              onClick={() => handleToggleAiPreference(option.key)}
                              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                                isEnabled ? "border-primary bg-primary/5" : "border-border/60 bg-background"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <span className="font-medium">{option.title}</span>
                                {isEnabled ? <CheckCircle2 className="h-4 w-4 text-primary" /> : null}
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">{option.description}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4">
                    <p className="font-medium">What you unlock next</p>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                      {unlocks.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6">
                <div className="flex items-center gap-2">
                  {currentStep > 0 ? (
                    <Button type="button" variant="outline" onClick={goBack}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back
                    </Button>
                  ) : null}
                  {currentStep < 2 ? (
                    <Button type="button" variant="ghost" onClick={() => setCurrentStep(2)}>
                      Save later
                    </Button>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  {currentStep < 2 ? (
                    <Button type="button" onClick={goNext}>
                      {currentStep === 0 ? "Continue" : "Review profile"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="submit" disabled={updateLoading}>
                      {updateLoading ? (
                        <>
                          <InlineLoadingSpinner size="sm" className="mr-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Complete profile
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </CardContent>

          <div className="border-t border-border/60 bg-muted/20 p-6 md:p-8 lg:border-l lg:border-t-0">
            <div className="space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary" className="w-fit">Live preview</Badge>
                <h3 className="text-2xl font-semibold tracking-tight">This is what the app will use to personalize your experience.</h3>
                <p className="text-sm text-muted-foreground">
                  The more you tell us, the more accurate your dashboard, resume guidance, and interview prep become.
                </p>
              </div>

              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Personalized snapshot</CardTitle>
                  <CardDescription>
                    Based on your current selections.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Profile completeness</span>
                      <span className="font-medium">{profileCompletion}%</span>
                    </div>
                    <Progress value={profileCompletion} className="h-2" />
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="font-medium text-foreground">Current focus</p>
                    <div className="flex flex-wrap gap-2">
                      {personalizedPreview.length ? (
                        personalizedPreview.map((item) => (
                          <Badge key={item} variant="outline">
                            {item}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground">Choose an industry to unlock the preview.</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="font-medium text-foreground">Why this helps</p>
                    <ul className="space-y-2 text-muted-foreground">
                      <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />Better ATS keyword suggestions.</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />More relevant dashboard insights.</li>
                      <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />Resume and interview help aligned to your goal.</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/30 p-4">
                    <div className="flex items-start gap-3">
                      <WandSparkles className="mt-0.5 h-5 w-5 text-primary" />
                      <div className="space-y-1 text-sm">
                        <p className="font-medium text-foreground">Suggested next action</p>
                        <p className="text-muted-foreground">
                          {selectedIndustry?.name
                            ? `Finish the profile to start with ${selectedIndustry.name} insights and smarter resume guidance.`
                            : "Select an industry first so the app can tailor recommendations."}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">What we can personalize</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  {AI_FOCUS_OPTIONS.map((option) => (
                    <div key={option.key} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                      <span>{option.description}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}