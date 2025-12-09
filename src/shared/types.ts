import z from "zod";

export const FrameworkSchema = z.enum([
  "vanilla",
  "react",
  "tailwind",
  "backend",
  "fullstack",
]);

export type Framework = z.infer<typeof FrameworkSchema>;

export const GenerateRequestSchema = z.object({
  instructions: z.string().min(1).max(6000),
  framework: FrameworkSchema,
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const GenerateResponseSchema = z.object({
  files: z.record(z.string()),
});

export type GenerateResponse = z.infer<typeof GenerateResponseSchema>;

export const ProjectSchema = z.object({
  id: z.number(),
  title: z.string(),
  instructions: z.string(),
  framework: FrameworkSchema,
  files_json: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Project = z.infer<typeof ProjectSchema>;

export const SaveProjectRequestSchema = z.object({
  title: z.string().min(1).max(200),
  instructions: z.string(),
  framework: FrameworkSchema,
  files: z.record(z.string()),
});

export type SaveProjectRequest = z.infer<typeof SaveProjectRequestSchema>;
