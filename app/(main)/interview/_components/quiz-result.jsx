"use client";

import { Trophy, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function QuizResult({
  result,
  hideStartNew = false,
  onStartNew,
}) {
  if (!result) return null;

  const firstQuestion = result.questions?.[0];
  const wrongQuestions = (result.questions || []).filter((q) => !q.isCorrect);
  const focusSuggestions = wrongQuestions
    .slice(0, 3)
    .map((q) => q.question)
    .filter(Boolean);

  return (
    <div className="mx-auto">
      <h1 className="flex items-center gap-2 text-3xl gradient-title">
        <Trophy className="h-6 w-6 text-yellow-500" />
        Quiz Results
      </h1>

      <CardContent className="space-y-6">
        {firstQuestion && (
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              Difficulty: {firstQuestion.difficulty || "medium"}
            </Badge>
            <Badge variant="outline">
              {firstQuestion.timedMode
                ? `Timed: ${firstQuestion.timePerQuestion || 60}s/question`
                : "Practice mode"}
            </Badge>
            {firstQuestion.focusTopic && (
              <Badge variant="secondary">
                Focus: {firstQuestion.focusTopic}
              </Badge>
            )}
          </div>
        )}

        {/* Score Overview */}
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-bold">{result.quizScore.toFixed(1)}%</h3>
          <Progress value={result.quizScore} className="w-full" />
        </div>

        {/* Improvement Tip */}
        {result.improvementTip && (
          <div className="bg-muted p-4 rounded-lg">
            <p className="font-medium">Improvement Tip:</p>
            <p className="text-muted-foreground">{result.improvementTip}</p>
          </div>
        )}

        {focusSuggestions.length > 0 && (
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="font-medium">Suggested Focus Areas</p>
            {focusSuggestions.map((topic, index) => (
              <p key={index} className="text-sm text-muted-foreground">
                {index + 1}. {topic}
              </p>
            ))}
          </div>
        )}

        {/* Questions Review */}
        <div className="space-y-4">
          <h3 className="font-medium">Question Review</h3>
          {result.questions.map((q, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">{q.question}</p>
                {q.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Your answer: {q.userAnswer}</p>
                {!q.isCorrect && <p>Correct answer: {q.answer}</p>}
              </div>
              <div className="text-sm bg-muted p-2 rounded">
                <p className="font-medium">Explanation:</p>
                <p>{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {!hideStartNew && (
        <CardFooter>
          <Button onClick={onStartNew} className="w-full">
            Start New Quiz
          </Button>
        </CardFooter>
      )}
    </div>
  );
}
