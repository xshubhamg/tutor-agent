import { defineState } from "eve/context";

export type QuizResult = {
  topic: string;
  score: number;
  total: number;
  recordedAt: string;
};

export const quizProgress = defineState<{ results: QuizResult[] }>(
  "tutor-agent.quiz-progress",
  () => ({ results: [] }),
);
