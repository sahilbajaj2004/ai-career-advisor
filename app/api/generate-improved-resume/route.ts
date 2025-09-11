import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { resumeId, userId, targetRole, improvementFocus } = await request.json()

    if (!resumeId || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createServerClient()

    // Get the resume and its review
    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .select("*")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .single()

    if (resumeError || !resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    const { data: review } = await supabase
      .from("resume_reviews")
      .select("*")
      .eq("resume_id", resumeId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    // Generate improved resume version
    const { text: improvedResumeData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert resume writer and career coach. Create an improved version of the resume based on the feedback provided.

Return a JSON object with the complete improved resume:
{
  "improvedResume": {
    "personalInfo": {
      "name": "full name",
      "email": "email",
      "phone": "phone",
      "location": "location",
      "linkedin": "linkedin URL",
      "portfolio": "portfolio URL if applicable"
    },
    "summary": "improved professional summary",
    "experience": [
      {
        "title": "job title",
        "company": "company name",
        "duration": "duration",
        "location": "location",
        "bullets": ["improved bullet points with metrics and impact"]
      }
    ],
    "skills": {
      "technical": ["technical skills"],
      "soft": ["soft skills"],
      "tools": ["tools and technologies"]
    },
    "education": [
      {
        "degree": "degree",
        "institution": "institution",
        "year": "year",
        "details": "relevant details"
      }
    ],
    "certifications": ["certifications if any"],
    "projects": [
      {
        "title": "project title",
        "description": "project description with impact",
        "technologies": ["technologies used"]
      }
    ]
  },
  "improvements": [
    {
      "section": "section name",
      "change": "what was changed",
      "reason": "why it was changed",
      "impact": "expected impact"
    }
  ],
  "keyChanges": [
    "summary of major improvements made"
  ]
}

Focus on:
- ATS optimization
- Quantified achievements
- Action verbs
- Industry keywords
- Clear formatting
- Relevant skills highlighting`,
      prompt: `Improve this resume for ${targetRole || "career advancement"}:

Original Resume:
${JSON.stringify(resume.parsed_content, null, 2)}

${
  review
    ? `Previous Review Feedback:
${JSON.stringify(review.review_data, null, 2)}`
    : ""
}

Focus Areas: ${improvementFocus || "overall optimization"}

Create a significantly improved version that addresses all feedback and follows modern resume best practices.`,
    })

    let improvedResult
    try {
      improvedResult = JSON.parse(improvedResumeData)
    } catch (parseError) {
      console.error("Failed to parse improved resume:", parseError)
      return NextResponse.json({ error: "Improved resume parsing failed" }, { status: 500 })
    }

    // Save the improved resume
    const { data: savedImprovedResume, error: saveError } = await supabase
      .from("resumes")
      .insert({
        user_id: userId,
        filename: `${resume.filename.replace(/\.[^/.]+$/, "")}_improved.pdf`,
        file_url: resume.file_url, // Keep same file URL for now
        parsed_content: improvedResult.improvedResume,
        is_improved_version: true,
        original_resume_id: resumeId,
      })
      .select()
      .single()

    if (saveError) {
      console.error("Error saving improved resume:", saveError)
      return NextResponse.json({ error: "Failed to save improved resume" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      improvedResume: improvedResult,
      improvedResumeId: savedImprovedResume.id,
    })
  } catch (error) {
    console.error("Improved resume generation error:", error)
    return NextResponse.json({ error: "Improved resume generation failed" }, { status: 500 })
  }
}
