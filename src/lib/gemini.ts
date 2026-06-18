import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini API client
// Note: In Next.js, this will read process.env.GEMINI_API_KEY
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not defined. AI functions will use simulated fallbacks.');
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

function cleanJsonString(str: string): string {
  let cleaned = str.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '');
    cleaned = cleaned.replace(/\n?```$/, '');
  }
  return cleaned.trim();
}

export interface QuestionSetRequest {
  role: string;
  level: string;
  techStack: string;
  count: number;
}

export interface TranscriptItem {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp?: string;
}

export interface FeedbackResult {
  score: number;
  rubrics: {
    technical: number;
    communication: number;
    problemSolving: number;
  };
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  questionEvaluations: {
    question: string;
    userAnswer: string;
    analysis: string;
    betterAlternative: string;
  }[];
}

// 1. Generate Interview Questions
export async function generateInterviewQuestions(req: QuestionSetRequest): Promise<string[]> {
  const ai = getGeminiClient();

  if (!ai) {
    // Return simulated questions if API key is missing (for local testing dev UX)
    return [
      `Can you explain the difference between state and props in React, and when you would use one over the other?`,
      `How do you optimize a page that is loading slowly in a Next.js application, especially concerning server-side rendering?`,
      `Describe how you would handle global state management in a large-scale typescript application using ${req.techStack || 'React Context or Redux'}.`,
      `Can you discuss a complex technical challenge you faced while working with ${req.techStack || 'web technologies'} and how you resolved it?`,
      `How do you handle security vulnerabilities such as Cross-Site Scripting (XSS) in modern single-page applications?`,
    ].slice(0, req.count);
  }

  const prompt = `You are a professional technical recruiter/interviewer.
Create a set of ${req.count} mock interview questions for a candidate applying for:
Role: ${req.role}
Seniority: ${req.level}
Tech Stack/Topics: ${req.techStack}

Ensure the questions range from technical concepts to behavioral/scenario questions, tailored precisely to a "${req.level}" level candidate.
Return strictly a JSON array of strings representing the questions, for example:
["Question 1", "Question 2", "Question 3"]
Do not add any other markdown text, code blocks, or conversational greetings. Only output valid JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '[]';
    const parsed = JSON.parse(cleanJsonString(text));
    if (Array.isArray(parsed)) {
      return parsed;
    }
    throw new Error('Invalid JSON format returned from Gemini');
  } catch (error) {
    console.error('Error generating questions via Gemini:', error);
    // Return fallback on failure
    return [
      `Could you describe your experience with ${req.techStack}?`,
      `What are some best practices for designing scalable code in ${req.role}?`,
      `Explain a time you had to debug a difficult production issue.`,
    ].slice(0, req.count);
  }
}

// 2. Generate Post-Interview Feedback
export async function generateFeedback(
  role: string,
  level: string,
  techStack: string,
  questions: string[],
  transcript: TranscriptItem[]
): Promise<FeedbackResult> {
  const ai = getGeminiClient();

  if (!ai) {
    // Return mock feedback if API key is missing
    return {
      score: 78,
      rubrics: { technical: 8, communication: 7, problemSolving: 8 },
      strengths: [
        'Demonstrated strong technical understanding of core concepts.',
        'Communicated thoughts clearly and explained technical choices step-by-step.',
      ],
      weaknesses: [
        'Could have elaborated more on performance optimization techniques.',
        'Struggled slightly with structural scaling questions.',
      ],
      suggestions: [
        'Review React server component caching mechanisms.',
        'Practice timed explanation of system architecture diagrams.',
      ],
      questionEvaluations: questions.map((q, idx) => ({
        question: q,
        userAnswer: transcript.filter(t => t.role === 'candidate')[idx]?.text || 'No response recorded.',
        analysis: 'Good foundational answer, but lacks depth regarding deployment and testing constraints.',
        betterAlternative: 'A complete answer would highlight lifecycle rendering, boundary handling, and test suites.',
      })),
    };
  }

  const prompt = `You are an expert technical interviewer.
Evaluate the candidate's performance based on the following mock interview details:
Candidate Role: ${role}
Seniority: ${level}
Tech Stack: ${techStack}

Questions Asked:
${questions.map((q, idx) => `${idx + 1}. ${q}`).join('\n')}

Interview Transcript:
${transcript.map(t => `${t.role.toUpperCase()}: ${t.text}`).join('\n')}

Evaluate the transcript and return a detailed report in JSON format matching the following typescript schema:
{
  "score": number (0 to 100 overall score),
  "rubrics": {
    "technical": number (1 to 10 rating),
    "communication": number (1 to 10 rating),
    "problemSolving": number (1 to 10 rating)
  },
  "strengths": string[] (at least 2-3 specific strengths based on their answers),
  "weaknesses": string[] (at least 2-3 areas for improvement),
  "suggestions": string[] (3 specific practical coding/behavioral exercises or topics to study),
  "questionEvaluations": [
    {
      "question": string (exact question text),
      "userAnswer": string (summarized user's answer from transcript),
      "analysis": string (constructive critique on their answer),
      "betterAlternative": string (suggested ideal answer content)
    }
  ]
}

Only return the raw JSON object. Do not include markdown code block syntax. Ensure it is valid parseable JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '{}';
    return JSON.parse(cleanJsonString(text)) as FeedbackResult;
  } catch (error) {
    console.error('Error generating feedback via Gemini:', error);
    // Simple fallback
    return {
      score: 70,
      rubrics: { technical: 7, communication: 7, problemSolving: 7 },
      strengths: ['Prompt completion of the session.'],
      weaknesses: ['Transcript evaluation failed due to system limit.'],
      suggestions: ['Try another interview mock sessions.'],
      questionEvaluations: questions.map(q => ({
        question: q,
        userAnswer: 'Transcript unavailable.',
        analysis: 'Unable to analyze response.',
        betterAlternative: 'Review standard textbook definitions for this topic.',
      })),
    };
  }
}

// 3. Fallback Interactive Voice Chat Response (for turn-based browser speech mode)
export async function getFallbackInterviewResponse(
  transcript: TranscriptItem[],
  currentQuestionIndex: number,
  questions: string[],
  persona: string
): Promise<string> {
  const ai = getGeminiClient();

  const nextQuestion = questions[currentQuestionIndex + 1];
  const activeQuestion = questions[currentQuestionIndex];

  if (!ai) {
    // Mock interviewer voice response
    if (nextQuestion) {
      return `Got it, thanks for that explanation. Let's move on to the next question. ${nextQuestion}`;
    } else {
      return `Thank you, that was the final question of the interview. I've compiled your feedback, click "End Interview" to see your score.`;
    }
  }

  const prompt = `You are a professional mock interviewer named PrepVoice AI.
Your interviewer persona/vibe is: "${persona}".
You are conducting a live mock interview.
The candidate just finished answering Question ${currentQuestionIndex + 1}: "${activeQuestion}".
The next question is: ${nextQuestion ? `"${nextQuestion}"` : "None (this was the last question)"}.

Here is the transcript of the conversation so far:
${transcript.slice(-6).map(t => `${t.role.toUpperCase()}: ${t.text}`).join('\n')}

Task:
Write the interviewer's next response.
1. Acknowledge and briefly validate their answer to the current question (1 sentence, e.g., "Good point on state management" or "Excellent explanation").
2. Transition and read the next question clearly: "${nextQuestion || ''}".
3. If this was the last question, thank them for their time and instruct them to click the "End Interview" button to see their feedback dashboard.
4. Keep your output extremely concise (under 3 sentences or 45 words), natural, and clear for browser Text-to-Speech synthesis. Avoid markdown bold/italics.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return (response.text || '').trim();
  } catch (error) {
    console.error('Error getting fallback interviewer response:', error);
    if (nextQuestion) {
      return `I see. Let's proceed to the next question: ${nextQuestion}`;
    }
    return `Thank you. We have completed all questions. Please end the interview to receive your evaluation.`;
  }
}
