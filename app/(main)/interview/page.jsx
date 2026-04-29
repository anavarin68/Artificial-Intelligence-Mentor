import { getAssessments } from "@/actions/interview";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Code2, Brain } from "lucide-react";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performace-chart";
import QuizList from "./_components/quiz-list";

export default async function InterviewPrepPage() {
  const assessments = await getAssessments();

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-6xl font-bold gradient-title">
          Interview Preparation
        </h1>
      </div>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Mock Interview Quiz
              </CardTitle>
              <CardDescription>
                Practice multiple-choice interview questions based on your
                profile and track your score progression.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview/mock">
                <Button className="w-full">Start Mock Interview</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="h-5 w-5" />
                DSA & Coding Practice
              </CardTitle>
              <CardDescription>
                Train algorithm topics with timed DSA quizzes and practical
                coding challenges.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/interview/dsa-coding">
                <Button variant="outline" className="w-full">
                  Open DSA Practice Hub
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <StatsCards assessments={assessments} />
        <PerformanceChart assessments={assessments} />
        <QuizList assessments={assessments} />
      </div>
    </div>
  );
}
