"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Code2, Lightbulb, Sparkles } from "lucide-react";
import { generateCodingChallenges } from "@/actions/interview";
import useFetch from "@/hooks/use-fetch";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function CodingPractice() {
  const [config, setConfig] = useState({
    topic: "Data Structures and Algorithms",
    difficulty: "medium",
    challengeCount: 3,
  });

  const { loading, data, fn } = useFetch(generateCodingChallenges);

  const handleGenerate = async () => {
    await fn(config);
    toast.success("Coding challenges ready!");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            Coding Practice Generator
          </CardTitle>
          <CardDescription>
            Generate coding problems tailored to your interview goals.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic</label>
            <Input
              value={config.topic}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, topic: e.target.value }))
              }
              placeholder="e.g., Arrays, Graphs, Dynamic Programming"
              maxLength={80}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Difficulty</label>
              <Select
                value={config.difficulty}
                onValueChange={(value) =>
                  setConfig((prev) => ({ ...prev, difficulty: value }))
                }
              >
                <SelectTrigger>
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
              <label className="text-sm font-medium">Number of Challenges</label>
              <Select
                value={String(config.challengeCount)}
                onValueChange={(value) =>
                  setConfig((prev) => ({
                    ...prev,
                    challengeCount: Number(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select challenge count" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="5">5</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} className="w-full" disabled={loading}>
            Generate Coding Challenges
          </Button>
        </CardFooter>
      </Card>

      {loading && <LoadingSpinner message="Generating coding challenges..." />}

      {data?.length > 0 && (
        <div className="space-y-4">
          {data.map((challenge, index) => (
            <Card key={`${challenge.title}-${index}`}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-2xl">{challenge.title}</CardTitle>
                  <Badge>{challenge.difficulty}</Badge>
                </div>
                <CardDescription>Challenge {index + 1}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium mb-1">Problem</p>
                  <p className="text-muted-foreground">{challenge.problem}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="font-medium mb-1">Input</p>
                    <p className="text-sm text-muted-foreground">
                      {challenge.inputFormat}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Output</p>
                    <p className="text-sm text-muted-foreground">
                      {challenge.outputFormat}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-medium mb-1">Constraints</p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                    {challenge.constraints?.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-medium mb-1">Examples</p>
                  <ul className="space-y-2">
                    {challenge.examples?.map((example, i) => (
                      <li key={i} className="text-sm text-muted-foreground">
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-medium mb-1 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" /> Hints
                  </p>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                    {challenge.hints?.map((hint, i) => (
                      <li key={i}>{hint}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-medium mb-1 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Starter Code
                  </p>
                  <pre className="bg-muted p-3 rounded-md text-xs overflow-x-auto">
                    <code>{challenge.starterCode}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
