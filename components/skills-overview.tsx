"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, TrendingUp } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface Skill {
  id: string
  name: string
  category: string
  proficiency_level: number
  is_verified: boolean
}

interface SkillsOverviewProps {
  userId: string
}

export function SkillsOverview({ userId }: SkillsOverviewProps) {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient()

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const { data, error } = await supabase
          .from("user_skills")
          .select("*")
          .eq("user_id", userId)
          .order("proficiency_level", { ascending: false })

        if (error) throw error
        setSkills(data || [])
      } catch (error) {
        console.error("Error fetching skills:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSkills()
  }, [userId, supabase])

  const skillsByCategory = skills.reduce(
    (acc, skill) => {
      if (!acc[skill.category]) {
        acc[skill.category] = []
      }
      acc[skill.category].push(skill)
      return acc
    },
    {} as Record<string, Skill[]>,
  )

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            Skills Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="h-4 bg-slate-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-blue-600" />
          Skills Overview
        </CardTitle>
        <CardDescription>
          {skills.length > 0
            ? `${skills.length} skills identified from your resume`
            : "Upload a resume to see your skills analysis"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {skills.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Brain className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No skills detected yet</p>
            <p className="text-sm">Upload your resume to get started</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
              <div key={category} className="space-y-3">
                <h3 className="font-medium text-slate-900 capitalize flex items-center gap-2">
                  {category}
                  <Badge variant="secondary" className="text-xs">
                    {categorySkills.length}
                  </Badge>
                </h3>
                <div className="space-y-2">
                  {categorySkills.map((skill) => (
                    <div key={skill.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700">{skill.name}</span>
                        {skill.is_verified && (
                          <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 min-w-[100px]">
                        <Progress value={skill.proficiency_level} className="w-16 h-2" />
                        <span className="text-xs text-slate-500 w-8">{skill.proficiency_level}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <TrendingUp className="h-4 w-4" />
                <span>Skills extracted using AI analysis</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
