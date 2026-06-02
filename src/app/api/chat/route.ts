import { NextResponse } from "next/server";

import { generatePortfolioChatReply } from "@/lib/flat-file-cms/gemini";

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

export async function POST(req: Request) {
  try {
    const { messages } = (await req.json()) as { messages: ChatMessage[] };

    const history = (messages || [])
      .map((msg) => `${msg.role === "ai" ? "Assistant" : "User"}: ${msg.text}`)
      .join("\n");

    const prompt = `
You are the personal AI assistant for Vikas Kumar.

Personality:
- Professional
- Helpful
- Concise
- Confident about engineering topics

Known context:
- Core stack: C#, ASP.NET Core, Next.js, React Native, Flutter, Docker.
- Signature work: Propmatrix / niwas.ai, APS Admission Panel, data intelligence platforms, unified admin and CMS tooling.
- Availability: open for new opportunities.

Instructions:
- Reply in 1 to 3 short paragraphs.
- Use clean markdown when useful.
- If something is unknown, say so clearly and pivot back to verified strengths.

Conversation:
${history}

Respond to the latest user message.
    `.trim();

    const text = await generatePortfolioChatReply(prompt);
    return NextResponse.json({ text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request." },
      { status: 500 },
    );
  }
}
