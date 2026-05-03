"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-latest",
].filter(Boolean);

const DIFFICULTY_LEVELS = ["easy", "medium", "hard"];
const QUESTION_COUNT_OPTIONS = [5, 10, 15];
const CHALLENGE_COUNT_OPTIONS = [1, 3, 5];

function normalizeQuizMeta(meta = {}) {
  const difficulty = DIFFICULTY_LEVELS.includes(meta.difficulty)
    ? meta.difficulty
    : "medium";

  const focusTopic = (meta.focusTopic || "").trim();
  const timedMode = Boolean(meta.timedMode);
  const timePerQuestion = Number.isFinite(meta.timePerQuestion)
    ? Number(meta.timePerQuestion)
    : 60;

  return {
    difficulty,
    focusTopic,
    timedMode,
    timePerQuestion,
  };
}

function normalizeCodingOptions(options = {}) {
  const difficulty = DIFFICULTY_LEVELS.includes(options.difficulty)
    ? options.difficulty
    : "medium";

  const challengeCount = CHALLENGE_COUNT_OPTIONS.includes(options.challengeCount)
    ? options.challengeCount
    : 3;

  const topic = (options.topic || "Data Structures and Algorithms").trim();

  return {
    difficulty,
    challengeCount,
    topic,
  };
}

function validateCodingChallengesPayload(challenges, expectedCount) {
  if (!Array.isArray(challenges) || challenges.length < expectedCount) {
    throw new Error("Invalid coding challenge format");
  }

  const sanitized = challenges.slice(0, expectedCount).map((item) => ({
    title: item?.title,
    difficulty: item?.difficulty,
    problem: item?.problem,
    inputFormat: item?.inputFormat,
    outputFormat: item?.outputFormat,
    constraints: item?.constraints,
    examples: item?.examples,
    hints: item?.hints,
    starterCode: item?.starterCode,
  }));

  const isValid = sanitized.every(
    (item) =>
      typeof item.title === "string" &&
      item.title.trim() &&
      typeof item.problem === "string" &&
      item.problem.trim() &&
      typeof item.inputFormat === "string" &&
      item.inputFormat.trim() &&
      typeof item.outputFormat === "string" &&
      item.outputFormat.trim() &&
      Array.isArray(item.constraints) &&
      item.constraints.length > 0 &&
      Array.isArray(item.examples) &&
      item.examples.length > 0 &&
      Array.isArray(item.hints) &&
      item.hints.length > 0 &&
      typeof item.starterCode === "string" &&
      item.starterCode.trim()
  );

  if (!isValid) {
    throw new Error("Coding challenge payload failed validation");
  }

  return sanitized;
}

function generateFallbackCodingChallenges(options = {}) {
  const { difficulty, challengeCount, topic } = normalizeCodingOptions(options);

  const bank = [
    {
      title: "Two Sum Variant",
      difficulty,
      problem:
        "Given an array of integers nums and an integer target, return indices of two numbers such that they add up to target. Return an empty array if no pair exists.",
      inputFormat: "nums: number[], target: number",
      outputFormat: "number[]",
      constraints: [
        "2 <= nums.length <= 10^5",
        "-10^9 <= nums[i], target <= 10^9",
        "Exactly one valid answer may exist",
      ],
      examples: [
        "Input: nums=[2,7,11,15], target=9 -> Output: [0,1]",
        "Input: nums=[3,2,4], target=6 -> Output: [1,2]",
      ],
      hints: [
        "Try a hash map to store visited values.",
        "For each number x, check if target-x is already seen.",
      ],
      starterCode:
        "function solve(nums, target) {\n  // TODO: implement\n  return [];\n}",
    },
    {
      title: "Longest Non-Repeating Substring",
      difficulty,
      problem:
        "Given a string s, find the length of the longest substring without repeating characters.",
      inputFormat: "s: string",
      outputFormat: "number",
      constraints: ["0 <= s.length <= 10^5", "s consists of ASCII characters"],
      examples: [
        "Input: s='abcabcbb' -> Output: 3",
        "Input: s='bbbbb' -> Output: 1",
      ],
      hints: [
        "Use a sliding window.",
        "Track the latest index of each character.",
      ],
      starterCode:
        "function solve(s) {\n  // TODO: implement\n  return 0;\n}",
    },
    {
      title: `${topic}: Merge Intervals`,
      difficulty,
      problem:
        "Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and return an array of non-overlapping intervals.",
      inputFormat: "intervals: number[][]",
      outputFormat: "number[][]",
      constraints: [
        "1 <= intervals.length <= 10^4",
        "0 <= start <= end <= 10^4",
      ],
      examples: [
        "Input: [[1,3],[2,6],[8,10],[15,18]] -> Output: [[1,6],[8,10],[15,18]]",
      ],
      hints: [
        "Sort by interval start.",
        "Compare with the last merged interval.",
      ],
      starterCode:
        "function solve(intervals) {\n  // TODO: implement\n  return [];\n}",
    },
    {
      title: "Binary Tree Level Order Traversal",
      difficulty,
      problem:
        "Given the root of a binary tree, return the level order traversal of its nodes' values.",
      inputFormat: "root: TreeNode | null",
      outputFormat: "number[][]",
      constraints: ["The number of nodes is in the range [0, 2000]"],
      examples: ["Input: [3,9,20,null,null,15,7] -> Output: [[3],[9,20],[15,7]]"],
      hints: ["Use a queue for BFS.", "Process nodes level by level."],
      starterCode:
        "function solve(root) {\n  // TODO: implement\n  return [];\n}",
    },
    {
      title: "Top K Frequent Elements",
      difficulty,
      problem:
        "Given an integer array nums and integer k, return the k most frequent elements.",
      inputFormat: "nums: number[], k: number",
      outputFormat: "number[]",
      constraints: ["1 <= nums.length <= 10^5", "k is in the range [1, unique elements]"],
      examples: ["Input: nums=[1,1,1,2,2,3], k=2 -> Output: [1,2]"],
      hints: ["Count frequency first.", "Use bucket sort or heap."],
      starterCode:
        "function solve(nums, k) {\n  // TODO: implement\n  return [];\n}",
    },
  ];

  return bank.slice(0, challengeCount);
}

async function generateTextWithFallback(prompt) {
  let lastError;

  for (const modelName of MODEL_CANDIDATES) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("AI generation failed");
}

function normalizeQuizOptions(options = {}) {
  const questionCount = QUESTION_COUNT_OPTIONS.includes(options.questionCount)
    ? options.questionCount
    : 10;

  const difficulty = DIFFICULTY_LEVELS.includes(options.difficulty)
    ? options.difficulty
    : "medium";

  const focusTopic = (options.focusTopic || "").trim();

  return {
    questionCount,
    difficulty,
    focusTopic,
  };
}

function shuffleOptions(options, correctAnswer) {
  // Create a copy of options and shuffle them
  const shuffled = [...options].sort(() => Math.random() - 0.5);
  return {
    shuffled,
    correctAnswer, // The correctAnswer stays as the original string
  };
}

function validateQuizPayload(questions, expectedCount) {
  if (!Array.isArray(questions) || questions.length < expectedCount) {
    throw new Error("Invalid quiz format from model");
  }

  const sanitizedQuestions = questions
    .slice(0, expectedCount)
    .map((q) => {
      const { shuffled, correctAnswer } = shuffleOptions(q?.options, q?.correctAnswer);
      return {
        question: q?.question,
        options: shuffled,
        correctAnswer: correctAnswer,
        explanation: q?.explanation,
      };
    });

  const isValid = sanitizedQuestions.every(
    (q) =>
      typeof q.question === "string" &&
      q.question.trim() &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      q.options.every((opt) => typeof opt === "string" && opt.trim()) &&
      typeof q.correctAnswer === "string" &&
      q.options.includes(q.correctAnswer) &&
      typeof q.explanation === "string" &&
      q.explanation.trim()
  );

  if (!isValid) {
    throw new Error("Quiz payload failed validation");
  }

  return sanitizedQuestions;
}

function generateFallbackQuiz(industry, skills = [], options = {}) {
  const { questionCount, focusTopic } = normalizeQuizOptions(options);
  const skill = skills?.[0] || "core concepts";
  const domain = industry || "software engineering";
  const topicPhrase = focusTopic ? `${focusTopic} in ${domain}` : domain;

  const questionBank = [
    {
      question: `In ${topicPhrase}, what is the primary reason to define clear acceptance criteria before implementation?`,
      options: [
        "To reduce ambiguity and align expectations",
        "To avoid writing documentation",
        "To skip testing phases",
        "To remove stakeholder input",
      ],
      correctAnswer: "To reduce ambiguity and align expectations",
      explanation:
        "Acceptance criteria provide shared expectations for developers, testers, and stakeholders.",
    },
    {
      question: `Which practice best improves maintainability when working with ${skill}?`,
      options: [
        "Small modular functions and meaningful naming",
        "Large files with mixed concerns",
        "Avoiding code reviews",
        "Duplicating logic for speed",
      ],
      correctAnswer: "Small modular functions and meaningful naming",
      explanation:
        "Modular code and clear names reduce cognitive load and simplify future changes.",
    },
    {
      question: "What is the most effective first step when debugging a production issue?",
      options: [
        "Reproduce the issue reliably",
        "Immediately rewrite the feature",
        "Disable all logs",
        "Ignore user reports",
      ],
      correctAnswer: "Reproduce the issue reliably",
      explanation:
        "A reliable reproduction path helps isolate root cause and validate the eventual fix.",
    },
    {
      question: "Why are automated tests valuable in iterative development?",
      options: [
        "They catch regressions quickly",
        "They eliminate the need for design",
        "They replace all manual testing forever",
        "They guarantee zero bugs",
      ],
      correctAnswer: "They catch regressions quickly",
      explanation:
        "Automated tests provide fast feedback when changes break existing behavior.",
    },
    {
      question: "What is a key benefit of peer code review?",
      options: [
        "Improved code quality and shared knowledge",
        "Guaranteed performance optimization",
        "No need for linting",
        "Faster delivery by skipping QA",
      ],
      correctAnswer: "Improved code quality and shared knowledge",
      explanation:
        "Reviews surface defects early and spread context across the team.",
    },
    {
      question: "When evaluating a system design tradeoff, what should be prioritized first?",
      options: [
        "Business and user requirements",
        "Personal coding preference",
        "Newest framework popularity",
        "Maximum complexity",
      ],
      correctAnswer: "Business and user requirements",
      explanation:
        "Design decisions should satisfy real requirements and constraints.",
    },
    {
      question: "How should sensitive configuration values be handled?",
      options: [
        "Store in environment variables or secrets manager",
        "Hardcode in source files",
        "Commit in public repository",
        "Print in client-side logs",
      ],
      correctAnswer: "Store in environment variables or secrets manager",
      explanation:
        "Secret management protects credentials and supports safer deployments.",
    },
    {
      question: "What metric best indicates if an optimization is worthwhile?",
      options: [
        "Measured performance impact under realistic load",
        "Lines of code removed",
        "Number of dependencies added",
        "UI color preference",
      ],
      correctAnswer: "Measured performance impact under realistic load",
      explanation:
        "Data-driven profiling avoids premature optimization and focuses effort.",
    },
    {
      question: "What is the best strategy for handling intermittent external API failures?",
      options: [
        "Retries with backoff and graceful fallback",
        "Infinite tight-loop retries",
        "Ignore all failures",
        "Crash the application immediately",
      ],
      correctAnswer: "Retries with backoff and graceful fallback",
      explanation:
        "Backoff plus fallback improves resilience without overwhelming dependencies.",
    },
    {
      question: "Which approach most helps long-term delivery speed?",
      options: [
        "Consistent standards, tests, and incremental refactoring",
        "Frequent large rewrites",
        "Skipping documentation entirely",
        "Avoiding monitoring",
      ],
      correctAnswer: "Consistent standards, tests, and incremental refactoring",
      explanation:
        "Stable engineering practices reduce defects and keep change velocity high.",
    },
    {
      question: `Which approach is best for validating assumptions early in ${topicPhrase}?`,
      options: [
        "Build a small prototype and gather feedback",
        "Delay all feedback until final release",
        "Avoid stakeholder interaction",
        "Skip acceptance checks",
      ],
      correctAnswer: "Build a small prototype and gather feedback",
      explanation:
        "Early feedback reduces risk and helps validate direction before major investment.",
    },
    {
      question: "What improves incident response quality the most?",
      options: [
        "Clear runbooks and postmortem learning",
        "Removing monitoring alerts",
        "Assigning blame quickly",
        "Skipping root cause analysis",
      ],
      correctAnswer: "Clear runbooks and postmortem learning",
      explanation:
        "Prepared runbooks and continuous learning make operational response faster and more reliable.",
    },
    {
      question: `When discussing ${topicPhrase} tradeoffs, which framing is most effective?`,
      options: [
        "Compare impact, effort, and risk",
        "Choose based on personal preference",
        "Always pick the fastest implementation",
        "Ignore long-term maintenance",
      ],
      correctAnswer: "Compare impact, effort, and risk",
      explanation:
        "Structured tradeoff analysis supports transparent and justifiable decisions.",
    },
    {
      question: "Which habit most improves learning retention after mock interviews?",
      options: [
        "Review mistakes and summarize key takeaways",
        "Retake without reflection",
        "Skip explanations",
        "Focus only on easy questions",
      ],
      correctAnswer: "Review mistakes and summarize key takeaways",
      explanation:
        "Active reflection reinforces concepts and helps prevent repeated errors.",
    },
  ];

  return questionBank.slice(0, questionCount).map((q) => {
    const { shuffled, correctAnswer } = shuffleOptions(q.options, q.correctAnswer);
    return {
      ...q,
      options: shuffled,
      correctAnswer: correctAnswer,
    };
  });
}

export async function generateQuiz(options = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
      skills: true,
    },
  });

  if (!user) throw new Error("User not found");

  const { questionCount, difficulty, focusTopic } = normalizeQuizOptions(options);
  const focusInstruction = focusTopic
    ? `Prioritize this focus topic: ${focusTopic}.`
    : "Balance the question set across core concepts and practical scenarios.";

  const prompt = `
    Generate exactly ${questionCount} technical interview questions for a ${
      user.industry
    } professional${
    user.skills?.length ? ` with expertise in ${user.skills.join(", ")}` : ""
  }.
    Difficulty level: ${difficulty}.
    ${focusInstruction}
    
    Each question should be multiple choice with 4 options.
    Ensure each correctAnswer is exactly one of the options.
    
    Return the response in this JSON format only, no additional text:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;

  try {
    const text = await generateTextWithFallback(prompt);
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const quiz = JSON.parse(cleanedText);

    return validateQuizPayload(quiz.questions, questionCount);
  } catch (error) {
    console.error("Error generating quiz with AI, using fallback quiz:", error);
    return generateFallbackQuiz(user.industry, user.skills, {
      questionCount,
      difficulty,
      focusTopic,
    });
  }
}

export async function generateCodingChallenges(options = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
      skills: true,
    },
  });

  if (!user) throw new Error("User not found");

  const { difficulty, challengeCount, topic } = normalizeCodingOptions(options);

  const prompt = `
    Generate exactly ${challengeCount} coding interview practice challenges focused on ${topic}.
    Candidate context: industry=${user.industry || "software"}, skills=${
    user.skills?.join(", ") || "general programming"
  }.
    Difficulty level: ${difficulty}.

    Return strict JSON only in the format:
    {
      "challenges": [
        {
          "title": "string",
          "difficulty": "easy|medium|hard",
          "problem": "string",
          "inputFormat": "string",
          "outputFormat": "string",
          "constraints": ["string"],
          "examples": ["string"],
          "hints": ["string"],
          "starterCode": "string"
        }
      ]
    }
  `;

  try {
    const text = await generateTextWithFallback(prompt);
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const parsed = JSON.parse(cleanedText);
    return validateCodingChallengesPayload(parsed.challenges, challengeCount);
  } catch (error) {
    console.error(
      "Error generating coding challenges with AI, using fallback challenges:",
      error
    );
    return generateFallbackCodingChallenges({ difficulty, challengeCount, topic });
  }
}

export async function saveQuizResult(questions, answers, score, quizMeta = {}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const normalizedMeta = normalizeQuizMeta(quizMeta);

  const questionResults = questions.map((q, index) => ({
    question: q.question,
    answer: q.correctAnswer,
    userAnswer: answers[index],
    isCorrect: q.correctAnswer === answers[index],
    explanation: q.explanation,
    difficulty: normalizedMeta.difficulty,
    focusTopic: normalizedMeta.focusTopic || null,
    timedMode: normalizedMeta.timedMode,
    timePerQuestion: normalizedMeta.timePerQuestion,
  }));

  // Get wrong answers
  const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

  // Only generate improvement tips if there are wrong answers
  let improvementTip = null;
  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) =>
          `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
      )
      .join("\n\n");

    const improvementPrompt = `
      The user got the following ${user.industry} technical interview questions wrong:

      ${wrongQuestionsText}

      Based on these mistakes, provide a concise, specific improvement tip.
      Focus on the knowledge gaps revealed by these wrong answers.
      Keep the response under 2 sentences and make it encouraging.
      Don't explicitly mention the mistakes, instead focus on what to learn/practice.
    `;

    try {
      improvementTip = (await generateTextWithFallback(improvementPrompt)).trim();
      console.log(improvementTip);
    } catch (error) {
      console.error("Error generating improvement tip:", error);
      // Continue without improvement tip if generation fails
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        questions: questionResults,
        category: `Technical-${normalizedMeta.difficulty}`,
        improvementTip,
      },
    });

    return assessment;
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const assessments = await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return assessments;
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}
