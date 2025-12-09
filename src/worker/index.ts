import { Hono } from "hono";
import { cors } from "hono/cors";
import { generateWebsiteCode } from "./services/codeGenerator";
import {
  GenerateRequestSchema,
  SaveProjectRequestSchema,
  type Project,
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Rate limiting map (in production, use KV or Durable Objects)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(ip);

  if (!limit || now > limit.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + 60000 }); // 1 minute
    return true;
  }

  if (limit.count >= 50) {
    return false;
  }

  limit.count++;
  return true;
}

app.post("/api/generate", async (c) => {
  try {
    const clientIp = c.req.header("cf-connecting-ip") || "unknown";

    if (!checkRateLimit(clientIp)) {
      return c.json({ error: "Rate limit exceeded. Maximum 50 requests per minute." }, 429);
    }

    const body = await c.req.json();
    console.log("Request body:", body);
    
    const validatedData = GenerateRequestSchema.parse(body);

    const apiKey = c.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY not found in environment");
      return c.json({ error: "Gemini API key not configured" }, 500);
    }

    console.log("Calling Gemini API...");
    const files = await generateWebsiteCode(
      validatedData.instructions,
      validatedData.framework,
      apiKey
    );

    console.log("Generated files:", Object.keys(files));
    return c.json({ files });
  } catch (error) {
    console.error("Generate endpoint error:", error);
    if (error instanceof Error) {
      console.error("Error stack:", error.stack);
      return c.json({ error: error.message }, 400);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.post("/api/history", async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = SaveProjectRequestSchema.parse(body);

    const result = await c.env.DB.prepare(
      `INSERT INTO projects (title, instructions, framework, files_json, updated_at) 
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`
    )
      .bind(
        validatedData.title,
        validatedData.instructions,
        validatedData.framework,
        JSON.stringify(validatedData.files)
      )
      .run();

    return c.json({ id: result.meta.last_row_id, success: true });
  } catch (error) {
    console.error("Save project error:", error);
    if (error instanceof Error) {
      return c.json({ error: error.message }, 400);
    }
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.get("/api/history", async (c) => {
  try {
    const result = await c.env.DB.prepare(
      `SELECT id, title, instructions, framework, files_json, created_at, updated_at 
       FROM projects 
       ORDER BY created_at DESC 
       LIMIT 50`
    ).all<Project>();

    const projects = result.results.map((project) => ({
      ...project,
      files: JSON.parse(project.files_json),
    }));

    return c.json({ projects });
  } catch (error) {
    console.error("Get history error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

app.get("/api/history/:id", async (c) => {
  try {
    const id = c.req.param("id");

    const result = await c.env.DB.prepare(
      `SELECT id, title, instructions, framework, files_json, created_at, updated_at 
       FROM projects 
       WHERE id = ?`
    )
      .bind(id)
      .first<Project>();

    if (!result) {
      return c.json({ error: "Project not found" }, 404);
    }

    const project = {
      ...result,
      files: JSON.parse(result.files_json),
    };

    return c.json({ project });
  } catch (error) {
    console.error("Get project error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default app;
