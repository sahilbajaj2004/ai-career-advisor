"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, TrendingUp, AlertTriangle, CheckCircle, BarChart3, Lightbulb, Loader2 } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface SkillAnalysisProps {
  userId: string
  resumeContent?: string
}

interface SkillGapAnalysis {
  id: string
  analysis_data: any
  career_level: string
  strongest_areas: string[]
  improvement_areas: string[]
  created_at: string
}

export function SkillAnalysisDashboard({ userId, resumeContent }: SkillAnalysisProps) {
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null)
  const [marketData, setMarketData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [marketLoading, setMarketLoading] = useState(false)

  const supabase = createBrowserClient()

  useEffect(() => {
    fetchLatestAnalysis()
  }, [userId])

  const fetchLatestAnalysis = async () => {
    try {
      const { data, error } = await supabase
        .from("skill_gap_analyses")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching analysis:", error)
        return
      }

      setAnalysis(data)
    } catch (error) {
      console.error("Error fetching analysis:", error)
    }
  }

  const runSkillAnalysis = async () => {
    if (!resumeContent) return

    setLoading(true)
    try {
      const response = await fetch("/api/analyze-skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeContent,
          userId,
        }),
      })

      if (!response.ok) throw new Error("Analysis failed")

      const result = await response.json()
      await fetchLatestAnalysis() // Refresh the analysis data
    } catch (error) {
      console.error("Analysis error:", error)
    } finally {
      setLoading(false)
    }
  }

  const runMarketAnalysis = async () => {
    if (!analysis?.analysis_data?.extractedSkills) return

    setMarketLoading(true)
    try {
      const skills = analysis.analysis_data.extractedSkills.map((skill: any) => skill.name)
      const response = await fetch("/api/job-market-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills,
          targetRole: "Software Engineer", // This could be dynamic based on user profile
          experienceLevel: analysis.career_level,
        }),
      })

      if (!response.ok) throw new Error("Market analysis failed")

      const result = await response.json()
      setMarketData(result.marketAnalysis)
    } catch (error) {
      console.error("Market analysis error:", error)
    } finally {
      setMarketLoading(false)
    }
  }

  if (!analysis && !resumeContent) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            Skill Analysis
          </CardTitle>
          <CardDescription>Upload a resume to get AI-powered skill analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-slate-500">
            <Brain className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No resume uploaded yet</p>
            <p className="text-sm">Upload your resume to get started with skill analysis</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Analysis Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            AI Skill Analysis
          </CardTitle>
          <CardDescription>Get comprehensive analysis of your skills and career positioning</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button onClick={runSkillAnalysis} disabled={loading || !resumeContent} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing Skills...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  {analysis ? "Re-analyze Skills" : "Analyze Skills"}
                </>
              )}
            </Button>
            {analysis && (
              <Button onClick={runMarketAnalysis} disabled={marketLoading} variant="outline">
                {marketLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing Market...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Market Analysis
                  </>
                )}
              </Button>
            )}
          </div>
          {analysis && (
            <p className="text-sm text-slate-600">
              Last analyzed: {new Date(analysis.created_at).toLocaleDateString()}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <Tabs defaultValue="skills" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="gaps">Skill Gaps</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="market">Market Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="skills" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Extracted Skills ({analysis.analysis_data.extractedSkills?.length || 0})
                </CardTitle>
                <CardDescription>Skills identified from your resume with proficiency analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysis.analysis_data.extractedSkills?.map((skill: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{skill.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {skill.category}
                            </Badge>
                            {skill.isCore && (
                              <Badge variant="default" className="text-xs bg-blue-600">
                                Core
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-1">{skill.evidence}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={skill.proficiencyLevel} className="w-20 h-2" />
                        <span className="text-sm font-medium text-slate-700 w-10">{skill.proficiencyLevel}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gaps" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Skill Gaps ({analysis.analysis_data.skillGaps?.length || 0})
                </CardTitle>
                <CardDescription>Areas for improvement to advance your career</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.analysis_data.skillGaps?.map((gap: any, index: number) => (
                    <div key={index} className="p-3 border border-amber-200 bg-amber-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-slate-900">{gap.skill}</span>
                        <Badge
                          variant={
                            gap.importance === "high"
                              ? "destructive"
                              : gap.importance === "medium"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {gap.importance} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600">{gap.reason}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-600" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>Personalized suggestions for career advancement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysis.analysis_data.recommendations?.map((rec: any, index: number) => (
                    <div key={index} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-slate-900">{rec.title}</span>
                        <Badge
                          variant={
                            rec.priority === "high"
                              ? "destructive"
                              : rec.priority === "medium"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">{rec.description}</p>
                      <Badge variant="outline" className="text-xs">
                        {rec.type.replace("_", " ")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="market" className="space-y-4">
            {marketData ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      Market Demand
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600">Overall Demand</p>
                        <p className="text-2xl font-bold text-slate-900 capitalize">
                          {marketData.marketDemand?.overall}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600">Market Trend</p>
                        <p className="text-2xl font-bold text-slate-900 capitalize">{marketData.marketDemand?.trend}</p>
                      </div>
                      <div className="text-center p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600">Salary Range</p>
                        <p className="text-lg font-bold text-slate-900">
                          ${marketData.marketDemand?.salaryRange?.min?.toLocaleString()} - $
                          {marketData.marketDemand?.salaryRange?.max?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Emerging Skills</CardTitle>
                    <CardDescription>High-demand skills to focus on learning</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {marketData.emergingSkills?.map((skill: any, index: number) => (
                        <div key={index} className="p-3 border border-slate-200 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-slate-900">{skill.skill}</span>
                            <Badge variant={skill.importance === "critical" ? "destructive" : "default"}>
                              {skill.importance}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">Time to learn: {skill.timeToLearn}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500">Run market analysis to see insights</p>
                  <Button onClick={runMarketAnalysis} disabled={marketLoading} className="mt-4">
                    Analyze Job Market
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
