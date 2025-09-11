import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { resumeContent, userId } = await request.json()

    if (!resumeContent || !userId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Use AI to extract and analyze skills
    const { text: skillAnalysis } = await generateText({
      model: openai("gpt-4o"),
      system: `You are an expert career analyst and skill extraction specialist. Analyze the provided resume content and extract skills with detailed analysis.

Return a JSON object with the following structure:
{
  "extractedSkills": [
    {
      "name": "skill name",
      "category": "technical|soft|domain|language|certification",
      "proficiencyLevel": 1-100,
      "yearsExperience": number,
      "isCore": boolean,
      "evidence": "brief explanation of how this skill was identified"
    }
  ],
  "skillGaps": [
    {
      "skill": "missing skill name",
      "category": "category",
      "importance": "high|medium|low",
      "reason": "why this skill is important for career growth"
    }
  ],
  "recommendations": [
    {
      "type": "skill_development|certification|experience",
      "title": "recommendation title",
      "description": "detailed recommendation",
      "priority": "high|medium|low"
    }
  ],
  "careerLevel": "entry|junior|mid|senior|lead|executive",
  "strongestAreas": ["area1", "area2", "area3"],
  "improvementAreas": ["area1", "area2", "area3"]
}

Be thorough and accurate in your analysis.`,
      prompt: `Analyze this resume content and extract skills with detailed analysis:

${resumeContent}`,
    })

    let analysisResult
    try {
      analysisResult = JSON.parse(skillAnalysis)
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError)
      return NextResponse.json({ error: "Analysis parsing failed" }, { status: 500 })
    }

    const supabase = createServerClient()

    // Save extracted skills to database
    const skillsToInsert = analysisResult.extractedSkills.map((skill: any) => ({
      user_id: userId,
      name: skill.name,
      category: skill.category,
      proficiency_level: skill.proficiencyLevel,
      years_experience: skill.yearsExperience || 0,
      is_core: skill.isCore || false,
      evidence: skill.evidence,
      is_verified: false,
    }))

    // Clear existing skills and insert new ones
    await supabase.from("user_skills").delete().eq("user_id", userId)

    const { error: skillsError } = await supabase.from("user_skills").insert(skillsToInsert)

    if (skillsError) {
      console.error("Error saving skills:", skillsError)
    }

    // Save skill gap analysis
    const { error: analysisError } = await supabase.from("skill_gap_analyses").insert({
      user_id: userId,
      analysis_data: analysisResult,
      career_level: analysisResult.careerLevel,
      strongest_areas: analysisResult.strongestAreas,
      improvement_areas: analysisResult.improvementAreas,
    })

    if (analysisError) {
      console.error("Error saving analysis:", analysisError)
    }

    return NextResponse.json({
      success: true,
      analysis: analysisResult,
      skillsCount: analysisResult.extractedSkills.length,
      gapsCount: analysisResult.skillGaps.length,
    })
  } catch (error) {
    console.error("Skill analysis error:", error)
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 })
  }
}
