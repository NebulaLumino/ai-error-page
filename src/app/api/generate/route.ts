import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { errorType, brandName, navOptions, contactOption } = await req.json();
    if (!errorType || !brandName) return NextResponse.json({ error: "Error type and brand name are required." }, { status: 400 });

    const prompt = `You are a conversion-focused UX copywriter. Generate engaging error pages for:

**Brand Name:** ${brandName}
**Error Type:** ${errorType}
**Primary Navigation Options:** ${navOptions || "Home, Products, About, Contact"}
**Contact/Support Option:** ${contactOption || "Support email or chat link"}

Generate for: ${errorType === "404 page not found" ? "404 page + suggestions for what to do next" : errorType === "500 server error" ? "500 page + reassurance message" : errorType === "Maintenance mode" ? "Maintenance page + expected downtime" : "All error types (404, 500, Maintenance)"}

For each error type:
- Headline (witty but not frustrating)
- Subheadline (what happened, in plain language)
- Body paragraph (reassurance, context)
- 3 navigation shortcut options
- Search bar copy (if 404)
- CTA button text
- Brand personality touches (a joke, fun fact, or mascot copy if appropriate)
- Redirect suggestion logic

Make the page feel human, not robotic.`;

    const completion = await client.chat.completions.create({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.8 });
    const result = completion.choices[0]?.message?.content || "Failed to generate copy.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
