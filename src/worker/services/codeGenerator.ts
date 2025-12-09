import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Framework } from "@/shared/types";

export async function generateWebsiteCode(
  instructions: string,
  framework: Framework,
  apiKey: string
): Promise<Record<string, string>> {
  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({ 
    model: "gemini-flash-latest",
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 4096,
    }
  });

  const systemPrompt = `You are a code generator. Generate complete, working code files.
CRITICAL: Return ONLY a valid JSON object. No explanations, no markdown, no text before or after.
Format: {"filename.ext": "file content here"}
Keep code simple and working. Use proper escaping for quotes and newlines in JSON.`;

  const prompts: Record<Framework, string> = {
    vanilla: `${systemPrompt}\n\nCreate HTML, CSS, and JS files for: ${instructions}`,
    react: `${systemPrompt}\n\nCreate React app files for: ${instructions}`,
    tailwind: `${systemPrompt}\n\nCreate HTML with Tailwind CSS for: ${instructions}`,
    backend: `${systemPrompt}\n\nCreate Node.js backend files for: ${instructions}`,
    fullstack: `${systemPrompt}\n\nCreate full-stack app files for: ${instructions}`
  };

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      console.log(`Attempt ${attempt}/2`);
      
      const result = await model.generateContent(prompts[framework]);
      const text = result.response.text();

      console.log("=== RAW RESPONSE ===");
      console.log(text.substring(0, 500));
      console.log("===================");

      // Try to extract JSON
      let jsonStr = text.trim();
      
      // Remove markdown blocks
      if (jsonStr.includes('```')) {
        const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match) jsonStr = match[1].trim();
      }

      // Find JSON boundaries
      const firstBrace = jsonStr.indexOf('{');
      const lastBrace = jsonStr.lastIndexOf('}');
      
      if (firstBrace === -1 || lastBrace === -1) {
        throw new Error("No JSON object found");
      }

      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);

      console.log("=== EXTRACTED JSON (first 300 chars) ===");
      console.log(jsonStr.substring(0, 300));
      console.log("========================================");

      const files = JSON.parse(jsonStr);

      if (!files || typeof files !== 'object' || Object.keys(files).length === 0) {
        throw new Error("Invalid file structure");
      }

      console.log("Generated files:", Object.keys(files));
      return files;

    } catch (error) {
      console.error(`Attempt ${attempt} failed:`, error);
      
      if (attempt === 2) {
        if (error instanceof SyntaxError) {
          throw new Error("Failed to generate valid code. Please try simpler instructions.");
        }
        throw new Error(error instanceof Error ? error.message : "Generation failed");
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  throw new Error("Generation failed after retries");
}
