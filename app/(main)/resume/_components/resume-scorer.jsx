"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { calculateATSScore } from "@/app/lib/ats-score";

export default function ResumeScorer({ content }) {
  const [scoreData, setScoreData] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!content?.trim()) {
        setScoreData(null);
        return;
      }

      try {
        setScoreData(calculateATSScore(content));
      } catch (error) {
        console.error("Error calculating score:", error);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [content]);

  if (!scoreData) return null;

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Resume Score</span>
          <span className={`text-2xl font-bold ${getScoreColor(scoreData.score)}`}>
            {scoreData.score}/100
          </span>
        </CardTitle>
        <CardDescription>ATS readiness and completeness check</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Progress value={scoreData.score} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {scoreData.score >= 80
              ? "Excellent - Ready to submit"
              : scoreData.score >= 60
              ? "Good - A few improvements recommended"
              : "Needs improvement - Address warnings below"}
          </p>
        </div>

        {scoreData.feedback.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Strengths</p>
            <div className="space-y-1">
              {scoreData.feedback.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {scoreData.warnings.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Suggestions</p>
            <div className="space-y-1">
              {scoreData.warnings.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
