import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { skills, targetRole, experienceLevel } = await request.json()

    if (!skills || !targetRole) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Analyze job market trends and skill demand
    const { text: marketAnalysis } = await generateText({
      model: openai("gpt-4o"),
      system: `You are a career market analyst with deep knowledge of job market trends, salary data, and skill demand across industries.

Analyze the provided skills against current job market trends for the target role and provide insights.

Return a JSON object with:
{
  "marketDemand": {
    "overall": "high|medium|low",
    "trend": "growing|stable|declining",
    "salaryRange": {
      "min": number,
      "max": number,
      "currency": "USD"
    }
  },
  "skillDemand": [
    {
      "skill": "skill name",
      "demand": "high|medium|low",
      "growth": "increasing|stable|decreasing",
      "averageSalaryImpact": "percentage increase in salary"
    }
  ],
  "emergingSkills": [
    {
      "skill": "skill name",
      "importance": "critical|important|nice-to-have",
      "timeToLearn": "weeks|months",
      "resources": ["learning resource suggestions"]
    }
  ],
  "industryInsights": [
    {
      "insight": "market insight",
      "impact": "high|medium|low"
    }
  ],
  "competitiveAdvantage": [
    "skill combinations that provide competitive advantage"
  ]
}`,
      prompt: `Analyze job market trends for:
Target Role: ${targetRole}
Experience Level: ${experienceLevel}
Current Skills: ${skills.join(", ")}

Provide comprehensive market analysis and skill demand insights.`,
    })

    let analysisResult
    try {
      analysisResult = JSON.parse(marketAnalysis)
    } catch (parseError) {
      console.error("Failed to parse market analysis:", parseError)
      return NextResponse.json({ error: "Market analysis parsing failed" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      marketAnalysis: analysisResult,
    })
  } catch (error) {
    console.error("Market analysis error:", error)
    return NextResponse.json({ error: "Market analysis failed" }, { status: 500 })
  }
}
