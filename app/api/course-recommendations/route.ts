import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { skills, experienceLevel, budget, timeCommitment } = await request.json()

    if (!skills || skills.length === 0) {
      return NextResponse.json({ error: "No skills provided" }, { status: 400 })
    }

    // Get personalized course recommendations
    const { text: courseData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are a learning advisor with extensive knowledge of online courses across all major platforms. Recommend specific, real courses that match the user's needs.

Return a JSON object with:
{
  "recommendations": [
    {
      "skill": "skill name",
      "courses": [
        {
          "title": "exact course title",
          "provider": "Coursera|Udemy|edX|Pluralsight|LinkedIn Learning|YouTube|FreeCodeCamp",
          "instructor": "instructor name if known",
          "rating": "course rating if known",
          "duration": "course duration",
          "level": "beginner|intermediate|advanced",
          "cost": "free|$X|subscription",
          "description": "brief course description",
          "keyTopics": ["main topics covered"],
          "certificate": true/false,
          "matchScore": 1-100
        }
      ]
    }
  ],
  "learningPaths": [
    {
      "title": "learning path title",
      "description": "path description",
      "courses": ["course titles in order"],
      "totalDuration": "total time needed",
      "totalCost": "total cost estimate"
    }
  ],
  "freeAlternatives": [
    {
      "skill": "skill name",
      "resources": [
        {
          "title": "resource title",
          "type": "video|article|tutorial|documentation",
          "provider": "provider name",
          "url": "URL if available",
          "description": "brief description"
        }
      ]
    }
  ]
}

Focus on real, current courses with accurate information.`,
      prompt: `Recommend courses for these skills: ${skills.join(", ")}

User Profile:
- Experience Level: ${experienceLevel || "intermediate"}
- Budget: ${budget || "flexible"}
- Time Commitment: ${timeCommitment || "5-10 hours per week"}

Provide specific, real course recommendations with accurate details.`,
    })

    let courseResult
    try {
      courseResult = JSON.parse(courseData)
    } catch (parseError) {
      console.error("Failed to parse course recommendations:", parseError)
      return NextResponse.json({ error: "Course recommendation parsing failed" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      recommendations: courseResult,
    })
  } catch (error) {
    console.error("Course recommendation error:", error)
    return NextResponse.json({ error: "Course recommendation failed" }, { status: 500 })
  }
}
