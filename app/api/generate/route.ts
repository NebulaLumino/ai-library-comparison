import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT =
  "You are an expert software engineer with deep knowledge of open source libraries and tools. " +
  "Given a list of libraries/tools and a use case, generate a detailed, unbiased comparison report.\n\n" +
  "Your comparison report MUST include ALL of the following sections:\n\n" +
  "## Overview\n" +
  "Brief intro to each library/tool: what it is, when it was created, who maintains it, popularity (GitHub stars, npm downloads).\n\n" +
  "## Feature Comparison Table\n" +
  "A Markdown table comparing the libraries on:\n" +
  "| Feature | [Lib A] | [Lib B] | [Lib C] |\n" +
  "Cover: Type safety, Learning curve, Documentation quality, Performance, Bundle size, Active maintenance, Community size, ORM features, Migration support, Real-time support, Edge functions compatibility.\n\n" +
  "## Pros and Cons (per library)\n" +
  "For each library: 3-5 concrete pros and 3-5 concrete cons with specific details.\n\n" +
  "## Performance Characteristics\n" +
  "Benchmark comparisons where applicable. Memory usage, startup time, query performance.\n\n" +
  "## Ecosystem & Tooling\n" +
  "DevTools, IDE support, debugging experience, testing utilities, related libraries in the ecosystem.\n\n" +
  "## Use Case Fit\n" +
  "Given the user's use case, which library fits best and why. Provide a recommendation with clear reasoning.\n\n" +
  "## Migration Complexity (if applicable)\n" +
  "If switching between libraries, what's the estimated effort and risk?\n\n" +
  "## Verdict\n" +
  "Clear recommendation with reasoning. Note any caveats or edge cases.\n\n" +
  "Format as clean Markdown with tables. Be objective and specific. " +
  "Output the complete report — no preamble.";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY environment variable");
  return new OpenAI({
    baseURL: process.env.OPENAI_API_BASE_URL || "https://api.deepseek.com/v1",
    apiKey,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { libraries, useCase } = await req.json();

    if (!libraries?.trim()) {
      return NextResponse.json({ error: "Please enter at least one library to compare." }, { status: 400 });
    }

    const userMessage =
      "Libraries to compare:\n" + libraries + "\n\n" +
      (useCase ? "Use case / context:\n" + useCase : "");

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      temperature: 0.4,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content?.trim() || "";

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("DeepSeek API error:", err);
    if (err instanceof OpenAI.APIError) {
      return NextResponse.json({ error: err.message }, { status: err.status || 500 });
    }
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 });
  }
}
