"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { LoadingSpinner, InlineLoadingSpinner } from "@/components/ui/loading-spinner";

export default function Quiz({ initialConfig = {} }) {
  const mergedInitialConfig = {
    difficulty: "medium",
    questionCount: 10,
    focusTopic: "",
    timedMode: false,
    timePerQuestion: 60,
    ...initialConfig,
  };

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [remainingTime, setRemainingTime] = useState(null);
  const [quizConfig, setQuizConfig] = useState(mergedInitialConfig);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quizData,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
      setRemainingTime(quizConfig.timedMode ? quizConfig.timePerQuestion : null);
    }
  }, [quizData, quizConfig.timedMode, quizConfig.timePerQuestion]);

  useEffect(() => {
    if (!quizData || resultData || !quizConfig.timedMode) return;
    if (remainingTime === null || remainingTime <= 0) return;

    const timer = setInterval(() => {
      setRemainingTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quizData, resultData, quizConfig.timedMode, remainingTime]);

  useEffect(() => {
    if (!quizConfig.timedMode || !quizData || resultData) return;
    if (remainingTime !== 0) return;

    toast.info("Time is up for this question. Moving ahead.");
    handleNext(true);
  }, [remainingTime, quizConfig.timedMode, quizData, resultData]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = (allowUnanswered = false) => {
    if (!allowUnanswered && !answers[currentQuestion]) return;

    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
      if (quizConfig.timedMode) {
        setRemainingTime(quizConfig.timePerQuestion);
      }
    } else {
      finishQuiz();
    }
  };

  const calculateScore = () => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (answer === quizData[index].correctAnswer) {
        correct++;
      }
    });
    return (correct / quizData.length) * 100;
  };

  const finishQuiz = async () => {
    const score = calculateScore();
    try {
      await saveQuizResultFn(quizData, answers, score, quizConfig);
      toast.success("Quiz completed!");
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  };

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setRemainingTime(quizConfig.timedMode ? quizConfig.timePerQuestion : null);
    generateQuizFn(quizConfig);
    setResultData(null);
  };

  if (generatingQuiz) {
    return <LoadingSpinner message="Generating quiz..." />;
  }

  // Show results if quiz is completed
  if (resultData) {
    return (
      <div className="mx-2">
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  if (!quizData) {
    return (
      <Card className="mx-2">
        <CardHeader>
          <CardTitle>Ready to test your knowledge?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Build a personalized quiz tailored to your current prep goal.
          </p>

          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <Select
              value={quizConfig.difficulty}
              onValueChange={(value) =>
                setQuizConfig((prev) => ({ ...prev, difficulty: value }))
              }
            >
              <SelectTrigger id="difficulty">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="question-count">Question Count</Label>
            <Select
              value={String(quizConfig.questionCount)}
              onValueChange={(value) =>
                setQuizConfig((prev) => ({
                  ...prev,
                  questionCount: Number(value),
                }))
              }
            >
              <SelectTrigger id="question-count">
                <SelectValue placeholder="Select number of questions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 Questions</SelectItem>
                <SelectItem value="10">10 Questions</SelectItem>
                <SelectItem value="15">15 Questions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="focus-topic">Focus Topic (Optional)</Label>
            <Input
              id="focus-topic"
              value={quizConfig.focusTopic}
              onChange={(e) =>
                setQuizConfig((prev) => ({
                  ...prev,
                  focusTopic: e.target.value,
                }))
              }
              placeholder="e.g., React performance, SQL joins, System design"
              maxLength={60}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timed-mode">Timed Mode</Label>
            <Select
              value={quizConfig.timedMode ? "on" : "off"}
              onValueChange={(value) =>
                setQuizConfig((prev) => ({
                  ...prev,
                  timedMode: value === "on",
                }))
              }
            >
              <SelectTrigger id="timed-mode">
                <SelectValue placeholder="Choose mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="off">Practice Mode</SelectItem>
                <SelectItem value="on">Timed Interview Mode</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {quizConfig.timedMode && (
            <div className="space-y-2">
              <Label htmlFor="time-per-question">Time Per Question</Label>
              <Select
                value={String(quizConfig.timePerQuestion)}
                onValueChange={(value) =>
                  setQuizConfig((prev) => ({
                    ...prev,
                    timePerQuestion: Number(value),
                  }))
                }
              >
                <SelectTrigger id="time-per-question">
                  <SelectValue placeholder="Choose timer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="45">45 seconds</SelectItem>
                  <SelectItem value="60">60 seconds</SelectItem>
                  <SelectItem value="90">90 seconds</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            You will get {quizConfig.questionCount} {quizConfig.difficulty}
            -level questions
            {quizConfig.focusTopic.trim()
              ? ` focused on ${quizConfig.focusTopic.trim()}.`
              : " tailored to your profile."}
            {quizConfig.timedMode
              ? ` Timed mode is ON (${quizConfig.timePerQuestion}s per question).`
              : ""}
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={() => generateQuizFn(quizConfig)} className="w-full">
            Start Quiz
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const question = quizData[currentQuestion];

  return (
    <Card className="mx-2">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span>
            Question {currentQuestion + 1} of {quizData.length}
          </span>
          {quizConfig.timedMode && (
            <span className="text-sm font-medium text-muted-foreground">
              Time left: {remainingTime}s
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-lg font-medium">{question.question}</p>
        <RadioGroup
          onValueChange={handleAnswer}
          value={answers[currentQuestion]}
          className="space-y-2"
        >
          {question.options.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`}>{option}</Label>
            </div>
          ))}
        </RadioGroup>

        {showExplanation && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="font-medium">Explanation:</p>
            <p className="text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        {!showExplanation && (
          <Button
            onClick={() => setShowExplanation(true)}
            variant="outline"
            disabled={!answers[currentQuestion]}
          >
            Show Explanation
          </Button>
        )}
        <Button onClick={() => handleNext(true)} variant="ghost">
          Skip
        </Button>
        <Button
          onClick={() => handleNext(false)}
          disabled={!answers[currentQuestion] || savingResult}
          className="ml-auto"
        >
          {savingResult ? (
            <>
              <InlineLoadingSpinner size="sm" className="mr-2" />
              Saving...
            </>
          ) : (
            <>
              {currentQuestion < quizData.length - 1
                ? "Next Question"
                : "Finish Quiz"}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
