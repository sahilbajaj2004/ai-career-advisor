import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { question, answer, questionData, targetRole } = await request.json()

    if (!question || !answer) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Evaluate the interview answer using AI
    const { text: evaluationData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert interview evaluator and career coach. Analyze the candidate's answer and provide constructive, actionable feedback.

Return a JSON object with:
{
  "evaluation": {
    "overallScore": 1-100,
    "overallFeedback": "comprehensive feedback on the answer",
    "strengths": ["what the candidate did well"],
    "areasForImprovement": ["specific areas to improve"],
    "missingElements": ["important points not addressed"]
  },
  "categoryScores": {
    "clarity": 1-100,
    "relevance": 1-100,
    "depth": 1-100,
    "structure": 1-100,
    "examples": 1-100
  },
  "improvedAnswer": {
    "suggestion": "improved version of the answer",
    "explanation": "why this version is better",
    "keyImprovements": ["specific improvements made"]
  },
  "interviewerPerspective": {
    "impression": "how an interviewer would perceive this answer",
    "followUpQuestions": ["likely follow-up questions"],
    "redFlags": ["any concerning aspects"],
    "positiveSignals": ["positive aspects that stand out"]
  },
  "actionableAdvice": [
    {
      "advice": "specific advice",
      "impact": "expected impact of following this advice"
    }
  ]
}

Be constructive, specific, and focus on actionable improvements.`,
      prompt: `Evaluate this interview answer:

Question: ${question}
Question Category: ${questionData?.category || "general"}
Key Points Expected: ${questionData?.keyPoints?.join(", ") || "Not specified"}
Target Role: ${targetRole || "Not specified"}

Candidate's Answer: ${answer}

Provide detailed, constructive evaluation with specific improvement suggestions.`,
    })

    let evaluationResult
    try {
      evaluationResult = JSON.parse(evaluationData)
    } catch (parseError) {
      console.error("Failed to parse evaluation response:", parseError)
      return NextResponse.json({ error: "Evaluation parsing failed" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      evaluation: evaluationResult,
    })
  } catch (error) {
    console.error("Interview answer evaluation error:", error)
    return NextResponse.json({ error: "Interview answer evaluation failed" }, { status: 500 })
  }
}
