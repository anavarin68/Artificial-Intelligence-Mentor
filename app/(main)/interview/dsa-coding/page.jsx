import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Quiz from "../_components/quiz";
import CodingPractice from "../_components/coding-practice";

export default function DsaCodingPracticePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/interview">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Interview Preparation
          </Button>
        </Link>
        <h1 className="text-5xl md:text-6xl font-bold gradient-title">
          DSA & Coding Practice
        </h1>
        <p className="text-muted-foreground">
          Train both your algorithm fundamentals and hands-on coding skills.
        </p>
      </div>

      <Tabs defaultValue="dsa-quiz" className="space-y-4">
        <TabsList>
          <TabsTrigger value="dsa-quiz">DSA Quiz</TabsTrigger>
          <TabsTrigger value="coding-practice">Coding Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="dsa-quiz">
          <Quiz
            initialConfig={{
              difficulty: "medium",
              questionCount: 10,
              focusTopic: "Data Structures and Algorithms",
              timedMode: true,
              timePerQuestion: 60,
            }}
          />
        </TabsContent>

        <TabsContent value="coding-practice">
          <CodingPractice />
        </TabsContent>
      </Tabs>
    </div>
  );
}
