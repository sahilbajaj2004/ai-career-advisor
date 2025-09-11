import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { userId, targetRole, timeframe, currentSkills, skillGaps, careerGoals } = await request.json()

    if (!userId || !targetRole) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Generate comprehensive career roadmap using AI
    const { text: roadmapData } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert career coach and learning path designer. Create a comprehensive, actionable career roadmap based on the user's current situation and goals.

Return a JSON object with the following structure:
{
  "roadmap": {
    "title": "roadmap title",
    "description": "brief description",
    "duration": "estimated timeframe",
    "difficulty": "beginner|intermediate|advanced"
  },
  "phases": [
    {
      "phase": 1,
      "title": "phase title",
      "duration": "timeframe",
      "description": "what to focus on in this phase",
      "skills": ["skills to develop"],
      "milestones": ["key achievements"],
      "courses": [
        {
          "title": "course title",
          "provider": "Coursera|Udemy|edX|Pluralsight|LinkedIn Learning",
          "duration": "course duration",
          "difficulty": "beginner|intermediate|advanced",
          "url": "course URL if available",
          "priority": "high|medium|low",
          "cost": "free|paid"
        }
      ],
      "projects": [
        {
          "title": "project title",
          "description": "project description",
          "skills": ["skills practiced"],
          "difficulty": "beginner|intermediate|advanced",
          "estimatedTime": "time to complete",
          "deliverables": ["what to build/create"]
        }
      ],
      "certifications": [
        {
          "name": "certification name",
          "provider": "provider name",
          "value": "high|medium|low",
          "cost": "approximate cost",
          "timeToComplete": "study time needed"
        }
      ]
    }
  ],
  "alternativePaths": [
    {
      "title": "alternative path title",
      "description": "brief description",
      "suitableFor": "who this path is best for"
    }
  ],
  "keyMilestones": [
    {
      "milestone": "milestone description",
      "timeframe": "when to achieve",
      "measurable": "how to measure success"
    }
  ],
  "resources": [
    {
      "type": "book|blog|community|tool|platform",
      "title": "resource title",
      "description": "why it's valuable",
      "url": "URL if available"
    }
  ]
}

Make the roadmap specific, actionable, and realistic. Include real course recommendations from major platforms.`,
      prompt: `Create a detailed career roadmap for:

Target Role: ${targetRole}
Timeframe: ${timeframe || "12 months"}
Current Skills: ${currentSkills?.join(", ") || "Not specified"}
Skill Gaps: ${skillGaps?.map((gap: any) => gap.skill).join(", ") || "Not specified"}
Career Goals: ${careerGoals || "Not specified"}

Focus on practical, actionable steps with real course and project recommendations.`,
    })

    let roadmapResult
    try {
      roadmapResult = JSON.parse(roadmapData)
    } catch (parseError) {
      console.error("Failed to parse roadmap response:", parseError)
      return NextResponse.json({ error: "Roadmap generation parsing failed" }, { status: 500 })
    }

    const supabase = createServerClient()

    // Save the generated roadmap
    const { data: savedRoadmap, error } = await supabase
      .from("career_paths")
      .insert({
        user_id: userId,
        target_role: targetRole,
        roadmap_data: roadmapResult,
        timeframe: timeframe || "12 months",
        status: "active",
      })
      .select()
      .single()

    if (error) {
      console.error("Error saving roadmap:", error)
      return NextResponse.json({ error: "Failed to save roadmap" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      roadmap: roadmapResult,
      roadmapId: savedRoadmap.id,
    })
  } catch (error) {
    console.error("Roadmap generation error:", error)
    return NextResponse.json({ error: "Roadmap generation failed" }, { status: 500 })
  }
}
