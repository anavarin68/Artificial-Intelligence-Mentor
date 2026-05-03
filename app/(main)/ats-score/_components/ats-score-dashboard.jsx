"use client";

import { useRef, useState } from "react";
import { UploadCloud, FileText, Sparkles, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import ResumeScorer from "@/app/(main)/resume/_components/resume-scorer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const SUPPORTED_EXTENSIONS = ["txt", "md", "markdown", "pdf", "docx"];

function getFileExtension(fileName) {
  const parts = (fileName || "").split(".");
  return parts.length > 1 ? parts.pop().toLowerCase() : "";
}

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event?.target?.result || "");
    reader.onerror = () => reject(new Error("Unable to read the file."));
    reader.readAsText(file);
  });
}

async function readPdfFile(file) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const worker = new Worker(
    new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url),
    { type: "module" }
  );
  pdfjs.GlobalWorkerOptions.workerPort = worker;

  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

  const pageTexts = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (pageText) {
      pageTexts.push(pageText);
    }
  }

    return pageTexts.join("\n\n");
  } finally {
    worker.terminate();
    pdfjs.GlobalWorkerOptions.workerPort = null;
  }
}

async function readDocxFile(file) {
  const mammoth = await import("mammoth/mammoth.browser");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value || "";
}

async function extractFileContent(file, extension) {
  if (["txt", "md", "markdown"].includes(extension) || file.type.startsWith("text/")) {
    return readTextFile(file);
  }

  if (extension === "pdf") {
    return readPdfFile(file);
  }

  if (extension === "docx") {
    return readDocxFile(file);
  }

  throw new Error("Unsupported file format.");
}

export default function ATSScoreDashboard() {
  const [isDragging, setIsDragging] = useState(false);
  const [draftContent, setDraftContent] = useState("");
  const [scoreContent, setScoreContent] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isReadingFile, setIsReadingFile] = useState(false);

  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;

    const extension = getFileExtension(file.name);
    const isTextMime = file.type.startsWith("text/");
    const isSupportedExtension = SUPPORTED_EXTENSIONS.includes(extension);

    if (!isTextMime && !isSupportedExtension) {
      toast.error("Upload .txt, .md, .pdf, or .docx, or paste resume text directly.");
      return;
    }

    try {
      setIsReadingFile(true);
      const content = await extractFileContent(file, extension);
      const trimmed = content.trim();

      if (!trimmed) {
        toast.error("The uploaded file is empty.");
        return;
      }

      setUploadedFileName(file.name);
      setDraftContent(trimmed);
      toast.success("Resume text loaded. Click Check ATS Score.");
    } catch (error) {
      toast.error(error.message || "Failed to read file.");
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    await processFile(file);
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    await processFile(file);
    event.target.value = "";
  };

  const handleCheckScore = () => {
    const trimmed = draftContent.trim();
    if (!trimmed) {
      toast.error("Add resume content first.");
      return;
    }

    setScoreContent(trimmed);
  };

  const clearUploadedFile = () => {
    setUploadedFileName("");
    setDraftContent("");
    setScoreContent("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-muted/30 p-6 shadow-sm md:p-8">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            ATS Score Dashboard
          </h1>
          <p className="max-w-3xl text-sm text-muted-foreground md:text-base">
            Drag and drop your resume text file or paste your resume below, then run an ATS check to review structure, keyword coverage, and parsing compatibility.
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/60 bg-background/70 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Upload or Paste Resume</CardTitle>
            <CardDescription>
                Supports .txt, .md, .pdf, and .docx files. You can also paste resume content manually.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border/60 bg-muted/20"
              }`}
            >
              <UploadCloud className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">
                Drag and drop resume file here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                or choose a file from your device
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => fileInputRef.current?.click()}
                disabled={isReadingFile}
              >
                {isReadingFile ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Reading file...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Choose File
                  </>
                )}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.markdown,.pdf,.doc,.docx,text/plain,text/markdown,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>

            {uploadedFileName && (
              <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3 py-2 text-sm">
                <span className="truncate">Loaded: {uploadedFileName}</span>
                <Button type="button" size="icon" variant="ghost" onClick={clearUploadedFile}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <Textarea
              value={draftContent}
              onChange={(event) => setDraftContent(event.target.value)}
              className="min-h-64"
              placeholder="Paste resume content here..."
            />

            <Button type="button" className="w-full" onClick={handleCheckScore}>
              <Sparkles className="mr-2 h-4 w-4" />
              Check ATS Score
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-background/70 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">ATS Analysis</CardTitle>
            <CardDescription>
              Score updates after you run a check. Improve your resume and run again for quick iteration.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {scoreContent ? (
              <ResumeScorer content={scoreContent} />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-10 text-center text-sm text-muted-foreground">
                Add resume text and click Check ATS Score to see the analysis.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
