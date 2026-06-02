import { GoogleGenAI } from "@google/genai";

import { stripMarkdownFence } from "@/lib/flat-file-cms/helpers";
import { CMSAIContentResult, CMSSEOResult } from "@/lib/flat-file-cms/types";

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in the environment.");
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }

  return geminiClient;
}

async function generateText(prompt: string) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return (response.text || "").trim();
}

async function generateJson<T>(prompt: string, fallback: T) {
  const raw = await generateText(prompt);

  try {
    return JSON.parse(stripMarkdownFence(raw)) as T;
  } catch {
    return fallback;
  }
}

export async function generateCMSDraft(prompt: string) {
  return generateJson<CMSAIContentResult>(
    [
      "You are an expert CMS content strategist.",
      "Return strict JSON with keys: title, content.",
      "Write the content in rich Markdown with headings, lists, and strong structure.",
      "The article should feel production-ready for a website CMS.",
      `User prompt: ${prompt}`,
    ].join("\n\n"),
    {
      title: "Generated Draft",
      content: "",
    },
  );
}

export async function generateSEOFromContent(title: string, content: string) {
  return generateJson<CMSSEOResult>(
    [
      "You are an SEO specialist.",
      "Return strict JSON with keys: seoTitle, seoDescription, keywords.",
      "keywords must be an array of short strings.",
      "Keep the SEO title concise and compelling.",
      "Keep the meta description under 160 characters.",
      `Title: ${title}`,
      `Content:\n${content}`,
    ].join("\n\n"),
    {
      seoTitle: title,
      seoDescription: "",
      keywords: [],
    },
  );
}

export async function generateExcerptFromContent(title: string, content: string) {
  const result = await generateJson<{ excerpt: string }>(
    [
      "You are a CMS editor.",
      "Return strict JSON with one key: excerpt.",
      "Keep the excerpt between 20 and 35 words.",
      `Title: ${title}`,
      `Content:\n${content}`,
    ].join("\n\n"),
    {
      excerpt: "",
    },
  );

  return result.excerpt;
}

export async function generateAltTextFromImage(input: {
  mimeType: string;
  base64Data: string;
  context?: string;
}) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        text: [
          "Generate short, descriptive alt text for this uploaded CMS image.",
          "Return only the alt text, without quotes or extra commentary.",
          input.context ? `Context: ${input.context}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },
      {
        inlineData: {
          mimeType: input.mimeType,
          data: input.base64Data,
        },
      },
    ],
  });

  return (response.text || "").trim();
}

export async function generatePortfolioChatReply(prompt: string) {
  return generateText(prompt);
}
