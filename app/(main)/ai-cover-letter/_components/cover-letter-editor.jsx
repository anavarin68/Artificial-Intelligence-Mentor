"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import useFetch from "@/hooks/use-fetch";
import {
  regenerateCoverLetter,
  updateCoverLetterContent,
} from "@/actions/cover-letter";
import CoverLetterPreview from "./cover-letter-preview";

const QUICK_INSTRUCTIONS = [
  "Make it more concise",
  "Make it more formal",
  "Highlight leadership experience",
  "Emphasize measurable achievements",
  "Optimize for ATS keywords",
];

export default function CoverLetterEditor({ coverLetter }) {
  const [content, setContent] = useState(coverLetter?.content || "");
  const [instruction, setInstruction] = useState("");
  const [mode, setMode] = useState("edit");

  const {
    loading: saving,
    fn: saveFn,
    data: savedLetter,
  } = useFetch(updateCoverLetterContent);

  const {
    loading: regenerating,
    fn: regenerateFn,
    data: regeneratedLetter,
  } = useFetch(regenerateCoverLetter);

  const effectiveLetter = useMemo(
    () => regeneratedLetter || savedLetter || coverLetter,
    [coverLetter, regeneratedLetter, savedLetter]
  );

  const onSave = async () => {
    await saveFn({ id: effectiveLetter.id, content });
    toast.success("Cover letter saved.");
  };

  const onRegenerate = async () => {
    const updated = await regenerateFn({
      id: effectiveLetter.id,
      instruction,
    });

    const nextContent = (updated?.content || "").trim();
    if (nextContent) {
      setContent(nextContent);
    }
    toast.success("Cover letter regenerated.");
  };

  const onCopyMarkdown = async () => {
    await navigator.clipboard.writeText(content || "");
    toast.success("Copied markdown content.");
  };

  const onCopyPlainText = async () => {
    const plain = (content || "")
      .replace(/^#+\s?/gm, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`(.*?)`/g, "$1");

    await navigator.clipboard.writeText(plain);
    toast.success("Copied plain text content.");
  };

  const downloadFile = (extension) => {
    const blob = new Blob([content || ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeCompany = (effectiveLetter.companyName || "company")
      .toLowerCase()
      .replace(/\s+/g, "-");
    const safeRole = (effectiveLetter.jobTitle || "role")
      .toLowerCase()
      .replace(/\s+/g, "-");

    link.href = url;
    link.download = `cover-letter-${safeRole}-${safeCompany}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (!effectiveLetter) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Refine Cover Letter</CardTitle>
          <CardDescription>
            Edit manually or regenerate with focused instructions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_INSTRUCTIONS.map((quick) => (
              <Button
                key={quick}
                variant="outline"
                size="sm"
                onClick={() => setInstruction(quick)}
                type="button"
              >
                {quick}
              </Button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="instruction">Regenerate Instruction</Label>
            <Textarea
              id="instruction"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g., Make it concise and emphasize product analytics impact"
              className="h-20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              onClick={onRegenerate}
              disabled={regenerating}
              variant="outline"
              type="button"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {regenerating ? "Regenerating..." : "Regenerate"}
            </Button>
            <Button onClick={onSave} disabled={saving} type="button">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button onClick={onCopyMarkdown} variant="outline" type="button">
              <Copy className="h-4 w-4 mr-2" />
              Copy Markdown
            </Button>
            <Button onClick={onCopyPlainText} variant="outline" type="button">
              <Copy className="h-4 w-4 mr-2" />
              Copy Plain Text
            </Button>
            <Button onClick={() => downloadFile("md")} variant="outline" type="button">
              <Download className="h-4 w-4 mr-2" />
              Download .md
            </Button>
            <Button onClick={() => downloadFile("txt")} variant="outline" type="button">
              <Download className="h-4 w-4 mr-2" />
              Download .txt
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant={mode === "edit" ? "default" : "outline"}
              onClick={() => setMode("edit")}
              type="button"
            >
              Edit
            </Button>
            <Button
              variant={mode === "preview" ? "default" : "outline"}
              onClick={() => setMode("preview")}
              type="button"
            >
              Preview
            </Button>
          </div>

          {mode === "edit" ? (
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[450px] font-mono text-sm"
            />
          ) : (
            <CoverLetterPreview content={content} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
