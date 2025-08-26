import { z } from "zod";

export const allowedDifficulties = ["easy", "medium", "hard"] as const;

export const LiveSearchSchema = z.object({
  course: z.string().min(1).optional(),
  topic: z.string().min(1).optional(),
  difficulty: z.enum(allowedDifficulties).optional(),
});

export type LiveSearch = z.infer<typeof LiveSearchSchema>;