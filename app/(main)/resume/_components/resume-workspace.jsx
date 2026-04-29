"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock3, FilePlus2, PencilLine, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import ResumeBuilder from "./resume-builder";
import ResumeScorer from "./resume-scorer";

export default function ResumeWorkspace({ initialContent }) {
  const { user } = useUser();
  const storageKey = useMemo(
    () => (user?.id ? `resume-dashboard-history:${user.id}` : null),
    [user?.id]
  );

  const builderRef = useRef(null);
  const atsRef = useRef(null);
  const historyRef = useRef(null);

  const [builderSeed, setBuilderSeed] = useState(initialContent || "");
  const [builderKey, setBuilderKey] = useState(0);
  const [currentContent, setCurrentContent] = useState(initialContent || "");
  const [showAts, setShowAts] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setBuilderSeed(initialContent || "");
    setCurrentContent(initialContent || "");
  }, [initialContent]);

  useEffect(() => {
    if (!storageKey) return;

    try {
      const storedHistory = localStorage.getItem(storageKey);
      if (!storedHistory) return;

      const parsedHistory = JSON.parse(storedHistory);
      if (Array.isArray(parsedHistory)) {
        setHistory(parsedHistory);
      }
    } catch (error) {
      console.error("Failed to load resume history:", error);
    }
  }, [storageKey]);

  const handleSnapshotSaved = (snapshot) => {
    if (!snapshot?.content?.trim()) return;

    setHistory((currentHistory) => {
      const nextHistory = [snapshot, ...currentHistory].slice(0, 10);
      if (storageKey) {
        localStorage.setItem(storageKey, JSON.stringify(nextHistory));
      }
      return nextHistory;
    });
  };

  const handleBuildNewResume = () => {
    setBuilderSeed("");
    setCurrentContent("");
    setBuilderKey((value) => value + 1);
    setShowAts(false);
    builderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEditResume = () => {
    historyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleShowAts = () => {
    setShowAts(true);
    atsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleRestoreVersion = (version) => {
    setBuilderSeed(version.content);
    setCurrentContent(version.content);
    setBuilderKey((value) => value + 1);
    setShowAts(true);
    builderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scoreTarget = currentContent || builderSeed || initialContent || "";

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-muted/30 p-6 shadow-sm md:p-8 lg:p-10">
        <div className="space-y-5">
          <div className="space-y-3">
            <Badge variant="secondary" className="w-fit">Resume Dashboard</Badge>
            <h1 className="max-w-6xl text-[clamp(2rem,4.2vw,4.6rem)] font-bold tracking-tight leading-[0.95]">
              Build, edit, and review every resume version in one place.
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground md:text-base lg:max-w-3xl">
              Start a new resume, jump to previous drafts, or open the ATS tracker only when you need it.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
            <Button type="button" className="h-16 justify-start rounded-2xl px-5 py-4" onClick={handleBuildNewResume}>
              <FilePlus2 className="mr-3 h-5 w-5" />
              <span className="text-left">
                <span className="block text-sm font-semibold">Build New Resume</span>
                <span className="block text-xs opacity-80">Start fresh from a blank draft</span>
              </span>
            </Button>
            <Button type="button" variant="outline" className="h-16 justify-start rounded-2xl px-5 py-4" onClick={handleEditResume}>
              <PencilLine className="mr-3 h-5 w-5" />
              <span className="text-left">
                <span className="block text-sm font-semibold">Edit Resume</span>
                <span className="block text-xs opacity-80">Jump to version history</span>
              </span>
            </Button>
            <Button type="button" variant="secondary" className="h-16 justify-start rounded-2xl px-5 py-4" onClick={handleShowAts}>
              <ShieldCheck className="mr-3 h-5 w-5" />
              <span className="text-left">
                <span className="block text-sm font-semibold">ATS Score</span>
                <span className="block text-xs opacity-80">Open the score tracker</span>
              </span>
            </Button>
          </div>
        </div>
      </section>

      <section ref={builderRef} className="space-y-6">
        <Card className="overflow-hidden border-border/60 bg-background/50 shadow-sm backdrop-blur-sm">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <CardContent className="p-4 md:p-6 lg:p-8">
            <ResumeBuilder
              key={builderKey}
              initialContent={builderSeed}
              onContentChange={setCurrentContent}
              onVersionSaved={handleSnapshotSaved}
            />
          </CardContent>
        </Card>
      </section>

      <section ref={historyRef} className="space-y-4">
        <Card className="overflow-hidden border-border/60 bg-background/45 shadow-sm backdrop-blur-sm">
          <CardHeader className="border-b border-border/60 bg-background/30 px-6 py-5 md:px-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Clock3 className="h-5 w-5 text-primary" />
                  Version History
                </CardTitle>
                <CardDescription>
                  Previous resumes and saved snapshots appear here. Select one to reload it into the builder.
                </CardDescription>
              </div>
              <Badge variant="secondary">{history.length} saved</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 md:p-6 lg:p-8">
            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-10 text-center text-sm text-muted-foreground">
                No previous resumes yet. Save your current draft to start building history.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {history.map((version, index) => (
                  <Card key={version.id} className="border-border/60 bg-background/70 shadow-sm backdrop-blur-sm">
                    <CardHeader className="px-6 pt-6 pb-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="text-lg">{version.title}</CardTitle>
                          <CardDescription>
                            {new Date(version.createdAt).toLocaleString()}
                          </CardDescription>
                        </div>
                        {index === 0 ? <Badge>Latest</Badge> : null}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 px-6 pb-6">
                      <p className="line-clamp-4 text-sm text-muted-foreground">
                        {version.content.replace(/\n+/g, " ").slice(0, 240)}
                      </p>
                      <Button type="button" className="w-full" onClick={() => handleRestoreVersion(version)}>
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Restore Version
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section ref={atsRef} className="space-y-4">
        <Card className="overflow-hidden border-border/60 bg-background/45 shadow-sm backdrop-blur-sm">
          <CardHeader className="border-b border-border/60 bg-background/30 px-6 py-5 md:px-8">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Sparkles className="h-5 w-5 text-primary" />
              ATS Score
            </CardTitle>
            <CardDescription>
              Resume readiness and keyword coverage for the current draft.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 md:p-6 lg:p-8">
            {showAts ? (
              <ResumeScorer content={scoreTarget} />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-10 text-center text-sm text-muted-foreground">
                Hidden by default. Click the top ATS Score button to open the tracker.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}