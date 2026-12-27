import { z } from "zod";

export const progressStatusSchema = z.enum(["new", "learning", "mastered"]);

export const updateProgressSchema = z.object({
  status: progressStatusSchema,
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const createStudySessionSchema = z.object({
  jlptLevel: z.number().int().min(1).max(5),
  mode: z.enum(["random", "sequential", "review"]),
  totalCards: z.number().int().min(1).max(2000),
  knownCount: z.number().int().min(0).optional(),
  unknownCount: z.number().int().min(0).optional(),
  startedAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().nullable().optional(),
});

export const updateStudySessionSchema = z.object({
  knownCount: z.number().int().min(0).optional(),
  unknownCount: z.number().int().min(0).optional(),
  completedAt: z.string().datetime().nullable().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(160).optional(),
  language: z.enum(["en", "id"]).optional(),
  defaultMode: z.enum(["random", "sequential", "review"]).optional(),
  defaultSessionSize: z.number().int().min(0).max(200).optional(),
});
