import { defineTool } from "eve/tools";
import { z } from "zod";
import { quizProgress } from "../lib/progress";

export default defineTool({
  description:
    "Record a graded quiz result for the learner so progress persists across turns.",
  inputSchema: z.object({
    topic: z.string().min(1).describe("Concept or topic the quiz covered"),
    score: z.number().int().min(0).describe("Number of questions answered correctly"),
    total: z.number().int().min(1).describe("Total number of quiz questions"),
  }),
  outputSchema: z.object({
    quizzesRecorded: z.number().int(),
    averageScorePct: z.number(),
    weakestTopic: z.string().nullable(),
  }),
  async execute({ topic, score, total }) {
    if (score > total) {
      throw new Error(`score (${score}) cannot exceed total (${total})`);
    }
    const previous = quizProgress.get();
    const results = [
      ...previous.results,
      { topic, score, total, recordedAt: new Date().toISOString() },
    ];
    quizProgress.update(() => ({ results }));
    const pct = results.map((r) => r.score / r.total);
    const averageScorePct =
      Math.round((pct.reduce((a, b) => a + b, 0) / pct.length) * 1000) / 10;
    const weakest = [...results].sort(
      (a, b) => a.score / a.total - b.score / b.total,
    )[0];
    return {
      quizzesRecorded: results.length,
      averageScorePct,
      weakestTopic: weakest?.topic ?? null,
    };
  },
});
