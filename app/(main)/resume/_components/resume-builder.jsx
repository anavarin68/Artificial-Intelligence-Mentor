"use client";

import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Download,
  Loader2,
  Save,
  Sparkles,
  WandSparkles,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { saveResume, generateSummary, improveWithAI } from "@/actions/resume";
import { EntryForm } from "./entry-form";
import ResumeTemplate from "./resume-template";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { resumeSchema } from "@/app/lib/schema";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";
import { InlineLoadingSpinner } from "@/components/ui/loading-spinner";

export default function ResumeBuilder({
  initialContent,
  onContentChange,
  onVersionSaved,
}) {
  const [activeTab, setActiveTab] = useState("edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const { user } = useUser();
  const saveResultRef = useRef(null);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      contactInfo: { name: "" },
      summary: "",
      skills: "",
      experience: [],
      education: [],
      projects: [],
    },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
    error: saveError,
  } = useFetch(saveResume);

  const { loading: isGeneratingSummary, fn: generateSummaryFn } = useFetch(generateSummary);
  const { loading: isImprovingSummary, fn: improveSummaryFn } = useFetch(improveWithAI);

  // Watch form fields for preview updates
  const formValues = watch();

  const normalizeLines = (value) =>
    (value || "")
      .split(/\n|•/)
      .map((line) => line.trim())
      .filter(Boolean);

  const buildSectionBullets = (text) =>
    normalizeLines(text)
      .map((line) => line.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);

  const handleGenerateSummary = async () => {
    try {
      const result = await generateSummaryFn({
        summary: formValues.summary || "",
        skills: formValues.skills || "",
        experience: formValues.experience || [],
        education: formValues.education || [],
        projects: formValues.projects || [],
        contactInfo: formValues.contactInfo || {},
      });

      console.log("📋 Generate Summary Result:", result);
      console.log("📋 Result Type:", typeof result);
      console.log("📋 Result Length:", result?.length);

      if (result && typeof result === "string" && result.trim().length > 0) {
        const trimmedResult = result.trim();
        console.log("✅ Setting summary to:", trimmedResult);
        
        setValue("summary", trimmedResult, { 
          shouldDirty: true, 
          shouldValidate: true,
          shouldTouch: true 
        });
        
        toast.success("✅ Summary generated successfully!");
      } else {
        console.error("❌ Empty or invalid result:", result);
        toast.error("Failed to generate summary - empty result");
      }
    } catch (error) {
      console.error("❌ Generate Summary Error:", error);
      toast.error(error?.message || "Failed to generate summary. Please try again.");
    }
  };

  const handleImproveSummary = async () => {
    try {
      const currentSummary = (formValues.summary || "").trim();

      if (!currentSummary) {
        toast.error("Please enter a summary first");
        return;
      }

      console.log("📝 Current Summary:", currentSummary);

      const result = await improveSummaryFn({
        current: currentSummary,
        type: "summary",
      });

      console.log("📝 Improve Summary Result:", result);
      console.log("📝 Result Type:", typeof result);
      console.log("📝 Result Length:", result?.length);

      if (result && typeof result === "string" && result.trim().length > 0) {
        const improvedText = result.trim();
        console.log("✅ Setting improved summary:", improvedText);
        
        setValue("summary", improvedText, { 
          shouldDirty: true, 
          shouldValidate: true,
          shouldTouch: true 
        });
        
        toast.success("✅ Summary improved successfully!");
      } else {
        console.error("❌ Invalid result received:", result);
        toast.error("Failed to improve summary - empty result");
      }
    } catch (error) {
      console.error("❌ Improve Summary Error:", error);
      toast.error(error?.message || "Failed to improve summary. Please try again.");
    }
  };

  const resumeData = {
    fullName: formValues.contactInfo?.name || user?.fullName || `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
    email: formValues.contactInfo?.email,
    phone: formValues.contactInfo?.mobile,
    location: formValues.contactInfo?.location,
    linkedin: formValues.contactInfo?.linkedin,
    github: formValues.contactInfo?.github,
    summary: formValues.summary,
    skills: formValues.skills,
    education: formValues.education,
    experience: formValues.experience,
    projects: formValues.projects,
  };

  const buildResumeMarkdown = () => {
    const contactParts = [
      resumeData.phone,
      resumeData.location,
      resumeData.email,
      resumeData.linkedin,
      resumeData.github,
    ].filter(Boolean);

    const sections = [
      `# ${resumeData.fullName || "Your Name"}`,
      contactParts.length ? contactParts.join(" | ") : "",
      resumeData.summary ? `## Objective\n\n${resumeData.summary}` : "",
      resumeData.education?.length
        ? `## Education\n\n${resumeData.education
            .map((entry) => {
              const dateRange = entry.current
                ? `${entry.startDate} - Present`
                : `${entry.startDate} - ${entry.endDate}`;
              return [
                `**${entry.title}**${dateRange ? ` | ${dateRange}` : ""}`,
                entry.organization ? `_${entry.organization}_` : "",
                entry.description || "",
              ]
                .filter(Boolean)
                .join("\n");
            })
            .join("\n\n")}`
        : "",
      resumeData.skills
        ? `## Technical Skills\n\n${normalizeLines(resumeData.skills)
            .map((line) => `- ${line}`)
            .join("\n")}`
        : "",
      resumeData.projects?.length
        ? `## Projects\n\n${resumeData.projects
            .map((entry) => {
              const bullets = buildSectionBullets(entry.description);
              return [
                `**• ${entry.title}**${entry.organization ? ` (${entry.organization})` : ""}`,
                bullets.length ? bullets.map((bullet) => `- ${bullet}`).join("\n") : "",
              ]
                .filter(Boolean)
                .join("\n");
            })
            .join("\n\n")}`
        : "",
      resumeData.experience?.length
        ? `## Experience\n\n${resumeData.experience
            .map((entry) => {
              const dateRange = entry.current
                ? `${entry.startDate} - Present`
                : `${entry.startDate} - ${entry.endDate}`;
              const bullets = buildSectionBullets(entry.description);
              return [
                `**• ${entry.title}**${entry.organization ? `, ${entry.organization}` : ""}${dateRange ? ` | ${dateRange}` : ""}`,
                bullets.length ? bullets.map((bullet) => `- ${bullet}`).join("\n") : "",
              ]
                .filter(Boolean)
                .join("\n");
            })
            .join("\n\n")}`
        : "",
    ].filter(Boolean);

    return sections.join("\n\n");
  };

  const formattedResumeContent = buildResumeMarkdown();

  // Update preview content when form values change
  useEffect(() => {
    if (activeTab === "edit") {
      setPreviewContent(formattedResumeContent || initialContent);
    }
  }, [formattedResumeContent, activeTab, initialContent]);

  useEffect(() => {
    if (typeof onContentChange === "function") {
      onContentChange(previewContent || "");
    }
  }, [previewContent, onContentChange]);

  // Handle save result
  useEffect(() => {
    if (saveResult && !isSaving && saveResult !== saveResultRef.current) {
      // Only process if this is a new save result
      saveResultRef.current = saveResult;
      toast.success("Resume saved successfully!");

      if (typeof onVersionSaved === "function") {
        onVersionSaved({
          id: crypto.randomUUID(),
          title: `Saved ${new Date().toLocaleString()}`,
          content: previewContent,
          createdAt: new Date().toISOString(),
        });
      }
    }
    if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [saveResult, saveError, isSaving, onVersionSaved, previewContent]);

  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      // Switch to preview tab to ensure element is available
      const currentTab = activeTab;
      if (activeTab !== "preview") {
        setActiveTab("preview");
        // Wait for DOM to update
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      const element = document.getElementById("resume-pdf");
      if (!element) {
        toast.error("Resume preview not found. Please try again.");
        setIsGenerating(false);
        return;
      }

      const opt = {
        margin: [10, 10, 10, 10],
        filename: "resume.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, allowTaint: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
      toast.success("Resume exported as PDF successfully!");
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateDOCX = async () => {
    setIsGenerating(true);
    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, UnderlineType } = await import("docx");
      
      const markdown = formattedResumeContent;
      const lines = markdown.split("\n");
      const paragraphs = [];

      lines.forEach((line) => {
        if (line.startsWith("# ")) {
          // Main heading (name)
          paragraphs.push(
            new Paragraph({
              text: line.replace("# ", ""),
              heading: HeadingLevel.HEADING_1,
              bold: true,
              size: 32,
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            })
          );
        } else if (line.startsWith("## ")) {
          // Section headings
          paragraphs.push(
            new Paragraph({
              text: line.replace("## ", ""),
              heading: HeadingLevel.HEADING_2,
              bold: true,
              size: 28,
              spacing: { before: 200, after: 100 },
            })
          );
        } else if (line.startsWith("**") && line.endsWith("**")) {
          // Bold text
          paragraphs.push(
            new Paragraph({
              text: line.replace(/\*\*/g, ""),
              bold: true,
              spacing: { after: 50 },
            })
          );
        } else if (line.startsWith("- ")) {
          // Bullet points
          paragraphs.push(
            new Paragraph({
              text: line.replace("- ", ""),
              bullet: { level: 0 },
              spacing: { after: 50 },
            })
          );
        } else if (line.trim()) {
          // Regular text
          paragraphs.push(
            new Paragraph({
              text: line,
              spacing: { after: 50 },
            })
          );
        } else {
          // Empty line
          paragraphs.push(new Paragraph(""));
        }
      });

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: paragraphs,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "resume.docx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("DOCX generation error:", error);
      toast.error("Failed to generate DOCX file");
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const contentToSave = formattedResumeContent || initialContent || "";
      const formattedContent = contentToSave
        .replace(/\n/g, "\n") // Normalize newlines
        .replace(/\n\s*\n/g, "\n\n") // Normalize multiple newlines to double newlines
        .trim();

      console.log(contentToSave, formattedContent);
      await saveResumeFn(contentToSave);
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  return (
    <div data-color-mode="light" className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-border/60 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Resume Builder
          </h2>
          <p className="text-sm text-muted-foreground">
            Save, export, and refine the active resume draft.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="destructive"
            onClick={handleSubmit(onSubmit)}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <InlineLoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save
              </>
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <InlineLoadingSpinner size="sm" className="mr-2" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={generatePDF}>
                <Download className="mr-2 h-4 w-4" />
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={generateDOCX}>
                <FileText className="mr-2 h-4 w-4" />
                Export as DOCX
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border/60 bg-background/60 p-5 shadow-sm md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input
                    {...register("contactInfo.name")}
                    type="text"
                    placeholder="John Doe"
                    error={errors.contactInfo?.name}
                  />
                  {errors.contactInfo?.name && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    {...register("contactInfo.email")}
                    type="email"
                    placeholder="your@email.com"
                    error={errors.contactInfo?.email}
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mobile Number</label>
                  <Input
                    {...register("contactInfo.mobile")}
                    type="tel"
                    placeholder="1234567890"
                    maxLength="10"
                  />
                  {errors.contactInfo?.mobile && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.mobile.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Location</label>
                  <Input
                    {...register("contactInfo.location")}
                    type="text"
                    placeholder="Lucknow, Uttar Pradesh"
                  />
                  {errors.contactInfo?.location && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.location.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">LinkedIn URL</label>
                  <Input
                    {...register("contactInfo.linkedin")}
                    type="url"
                    placeholder="https://linkedin.com/in/your-profile"
                  />
                  {errors.contactInfo?.linkedin && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.linkedin.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">GitHub URL</label>
                  <Input
                    {...register("contactInfo.github")}
                    type="url"
                    placeholder="https://github.com/your-handle"
                  />
                  {errors.contactInfo?.github && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.github.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Professional Summary</h3>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="Write a compelling professional summary..."
                    error={errors.summary}
                  />
                )}
              />
              <div className="flex flex-wrap gap-2 rounded-2xl border border-dashed border-border/60 bg-muted/20 p-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateSummary}
                  disabled={isGeneratingSummary || isImprovingSummary}
                >
                  {isGeneratingSummary ? (
                    <>
                      <InlineLoadingSpinner size="sm" className="mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate Summary
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleImproveSummary}
                  disabled={isGeneratingSummary || isImprovingSummary}
                >
                  {isImprovingSummary ? (
                    <>
                      <InlineLoadingSpinner size="sm" className="mr-2" />
                      Improving...
                    </>
                  ) : (
                    <>
                      <WandSparkles className="mr-2 h-4 w-4" />
                      Improve with AI
                    </>
                  )}
                </Button>
              </div>
              {errors.summary && (
                <p className="text-sm text-red-500">{errors.summary.message}</p>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Skills</h3>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="List skills on separate lines, for example: Languages: Java, C\nFrameworks & Web: Spring Boot, React.js"
                    error={errors.skills}
                  />
                )}
              />
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            {/* Experience */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Work Experience</h3>
              <Controller
                name="experience"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Experience"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.experience && (
                <p className="text-sm text-red-500">
                  {errors.experience.message}
                </p>
              )}
            </div>

            {/* Education */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Education</h3>
              <Controller
                name="education"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Education"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.education && (
                <p className="text-sm text-red-500">
                  {errors.education.message}
                </p>
              )}
            </div>

            {/* Projects */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Projects</h3>
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Project"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.projects && (
                <p className="text-sm text-red-500">
                  {errors.projects.message}
                </p>
              )}
            </div>
          </form>
        </TabsContent>

        <TabsContent value="preview">
          <div className="overflow-x-auto rounded-2xl border border-border/60 bg-[#f3efe7] p-4 shadow-sm md:p-6">
            <div id="resume-pdf" className="mx-auto w-full max-w-[794px]">
              <ResumeTemplate resume={resumeData} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
