import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { resumeId, userId, targetRole } = await request.json()

    if (!resumeId || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createServerClient()

    // Get the resume data
    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .single()

    if (resumeError || !resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    // Generate comprehensive resume review using AI
    const { text: reviewData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert resume reviewer and career coach with 15+ years of experience helping professionals optimize their resumes for ATS systems and hiring managers.

Analyze the provided resume content and provide a comprehensive review with specific, actionable feedback.

Return a JSON object with the following structure:
{
  "overallScore": 1-100,
  "overallFeedback": "comprehensive summary of strengths and areas for improvement",
  "sections": {
    "personalInfo": {
      "score": 1-100,
      "feedback": "specific feedback",
      "suggestions": ["actionable suggestions"]
    },
    "summary": {
      "score": 1-100,
      "feedback": "specific feedback",
      "suggestions": ["actionable suggestions"],
      "improvedVersion": "rewritten summary if needed"
    },
    "experience": {
      "score": 1-100,
      "feedback": "specific feedback",
      "suggestions": ["actionable suggestions"],
      "improvedEntries": [
        {
          "original": "original bullet point",
          "improved": "improved version with metrics and impact",
          "explanation": "why this is better"
        }
      ]
    },
    "skills": {
      "score": 1-100,
      "feedback": "specific feedback",
      "suggestions": ["actionable suggestions"],
      "recommendedSkills": ["skills to add"],
      "skillsToRemove": ["outdated or irrelevant skills"]
    },
    "education": {
      "score": 1-100,
      "feedback": "specific feedback",
      "suggestions": ["actionable suggestions"]
    },
    "formatting": {
      "score": 1-100,
      "feedback": "specific feedback about layout, formatting, ATS compatibility",
      "suggestions": ["formatting improvements"]
    }
  },
  "atsCompatibility": {
    "score": 1-100,
    "issues": ["ATS issues found"],
    "recommendations": ["how to fix ATS issues"]
  },
  "keywordOptimization": {
    "score": 1-100,
    "missingKeywords": ["important keywords missing"],
    "keywordDensity": "analysis of keyword usage",
    "suggestions": ["keyword optimization suggestions"]
  },
  "industrySpecific": {
    "score": 1-100,
    "feedback": "industry-specific feedback",
    "suggestions": ["industry-specific improvements"]
  },
  "actionItems": [
    {
      "priority": "high|medium|low",
      "category": "content|formatting|keywords|ats",
      "task": "specific task to complete",
      "impact": "expected impact of this change"
    }
  ],
  "beforeAfterExample": {
    "section": "which section this example is from",
    "before": "original text",
    "after": "improved text",
    "improvements": ["what was improved"]
  }
}

Be specific, actionable, and focus on measurable improvements. Consider ATS optimization, keyword density, and modern resume best practices.`,
      prompt: `Review this resume for ${targetRole || "general career advancement"}:

Resume Content:
${JSON.stringify(resume.parsed_content, null, 2)}

Provide comprehensive feedback with specific improvements and before/after examples.`,
    })

    let reviewResult
    try {
      reviewResult = JSON.parse(reviewData)
    } catch (parseError) {
      console.error("Failed to parse review response:", parseError)
      return NextResponse.json({ error: "Review parsing failed" }, { status: 500 })
    }

    // Save the review to database
    const { data: savedReview, error: saveError } = await supabase
      .from("resume_reviews")
      .insert({
        user_id: userId,
        resume_id: resumeId,
        review_data: reviewResult,
        overall_score: reviewResult.overallScore,
        target_role: targetRole,
      })
      .select()
      .single()

    if (saveError) {
      console.error("Error saving review:", saveError)
      return NextResponse.json({ error: "Failed to save review" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      review: reviewResult,
      reviewId: savedReview.id,
    })
  } catch (error) {
    console.error("Resume review error:", error)
    return NextResponse.json({ error: "Resume review failed" }, { status: 500 })
  }
}
