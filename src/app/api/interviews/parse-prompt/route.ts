import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: {
          role: 'Frontend Engineer',
          level: 'Mid',
          techStack: 'React, TypeScript, CSS',
          questionCount: 5,
          persona: 'Technical',
        },
      });
    }

    const body = await req.json();
    const { prompt } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemPrompt = `You are an AI assistant that parses a candidate's conversational request for a mock interview and extracts structured configuration parameters.
Analyze the user request: "${prompt}"

Return strictly a JSON object with the following fields:
- "role": string (e.g., "Frontend Developer", "Python Backend Developer", "Product Manager", or standard industry title)
- "level": string (MUST be one of: "Junior", "Mid", "Senior", "Lead")
- "techStack": string (comma-separated list of tools/technologies mentioned, e.g. "React, Node.js, TypeScript")
- "questionCount": number (number of questions, default 5, min 3, max 10)
- "persona": string (MUST be one of: "Friendly", "Strict", "Technical", "HR")

Only return the raw JSON object. Do not include markdown code block syntax. Ensure it is valid parseable JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    let cleanedText = text.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(?:json)?\n?/, '');
      cleanedText = cleanedText.replace(/\n?```$/, '');
    }
    const parsed = JSON.parse(cleanedText.trim());

    return NextResponse.json({ success: true, data: parsed });
  } catch (error) {
    console.error('Parse prompt error:', error);
    return NextResponse.json({ error: 'Failed to parse prompt configuration' }, { status: 500 });
  }
}
