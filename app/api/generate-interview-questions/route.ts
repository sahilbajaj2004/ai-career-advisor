import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { userId, targetRole, experienceLevel, interviewType, skills } = await request.json()

    if (!userId || !targetRole) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Generate interview questions using AI
    const { text: questionsData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert technical interviewer and hiring manager with 15+ years of experience conducting interviews across various roles and industries.

Generate a comprehensive set of interview questions tailored to the specific role and candidate profile.

Return a JSON object with:
{
  "interviewSession": {
    "title": "interview session title",
    "description": "brief description of what this interview covers",
    "estimatedDuration": "estimated time in minutes",
    "difficulty": "entry|intermediate|advanced|senior"
  },
  "questions": [
    {
      "id": "unique_id",
      "category": "behavioral|technical|situational|company_culture|problem_solving",
      "question": "the interview question",
      "followUpQuestions": ["potential follow-up questions"],
      "keyPoints": ["what the interviewer is looking for"],
      "sampleAnswer": "example of a strong answer",
      "evaluationCriteria": ["criteria for evaluating the answer"],
      "difficulty": "easy|medium|hard",
      "timeLimit": "suggested time in minutes"
    }
  ],
  "interviewTips": [
    "specific tips for this type of interview"
  ],
  "commonMistakes": [
    "common mistakes to avoid"
  ]
}

Make questions realistic, relevant, and appropriately challenging for the experience level.`,
      prompt: `Generate interview questions for:

Role: ${targetRole}
Experience Level: ${experienceLevel || "intermediate"}
Interview Type: ${interviewType || "general"}
Key Skills: ${skills?.join(", ") || "Not specified"}

Create 8-12 questions covering different categories (behavioral, technical, situational) that are realistic for this role and experience level.`,
    })

    let questionsResult
    try {
      questionsResult = JSON.parse(questionsData)
    } catch (parseError) {
      console.error("Failed to parse questions response:", parseError)
      return NextResponse.json({ error: "Questions generation parsing failed" }, { status: 500 })
    }

    const supabase = createServerClient()

    // Save the interview session
    const { data: savedSession, error } = await supabase
      .from("mock_interviews")
      .insert({
        user_id: userId,
        target_role: targetRole,
        interview_type: interviewType || "general",
        questions_data: questionsResult,
        status: "pending",
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving interview session:", error)
      return NextResponse.json({ error: "Failed to save interview session" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      session: questionsResult,
      sessionId: savedSession.id,
    })
  } catch (error) {
    console.error("Interview questions generation error:", error)
    return NextResponse.json({ error: "Interview questions generation failed" }, { status: 500 })
  }
}
