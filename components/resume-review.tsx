"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  FileText,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Eye,
  Download,
  Loader2,
  Star,
  ArrowRight,
  Zap,
} from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface ResumeReviewProps {
  userId: string
  resumes: any[]
}

interface Review {
  id: string
  review_data: any
  overall_score: number
  target_role: string
  created_at: string
}

export function ResumeReview({ userId, resumes }: ResumeReviewProps) {
  const [selectedResume, setSelectedResume] = useState<any>(null)
  const [review, setReview] = useState<Review | null>(null)
  const [improvedResume, setImprovedResume] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [improvingResume, setImprovingResume] = useState(false)
  const [targetRole, setTargetRole] = useState("")

  const supabase = createBrowserClient()

  useEffect(() => {
    if (resumes.length > 0) {
      setSelectedResume(resumes[0])
      fetchReview(resumes[0].id)
    }
  }, [resumes])

  const fetchReview = async (resumeId: string) => {
    try {
      const { data, error } = await supabase
        .from("resume_reviews")
        .select("*")
        .eq("resume_id", resumeId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single()

      if (error && error.code !== "PGRST116") {
        console.error("Error fetching review:", error)
        return
      }

      setReview(data)
    } catch (error) {
      console.error("Error fetching review:", error)
    }
  }

  const generateReview = async () => {
    if (!selectedResume) return

    setLoading(true)
    try {
      const response = await fetch("/api/review-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResume.id,
          userId,
          targetRole,
        }),
      })

      if (!response.ok) throw new Error("Review generation failed")

      const result = await response.json()
      setReview(result.review)
    } catch (error) {
      console.error("Review generation error:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateImprovedResume = async () => {
    if (!selectedResume) return

    setImprovingResume(true)
    try {
      const response = await fetch("/api/generate-improved-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: selectedResume.id,
          userId,
          targetRole,
          improvementFocus: "overall optimization",
        }),
      })

      if (!response.ok) throw new Error("Improved resume generation failed")

      const result = await response.json()
      setImprovedResume(result.improvedResume)
    } catch (error) {
      console.error("Improved resume generation error:", error)
    } finally {
      setImprovingResume(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary"
    return "destructive"
  }

  if (resumes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Resume Review
          </CardTitle>
          <CardDescription>Get AI-powered feedback to improve your resume</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-slate-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No resumes uploaded yet</p>
            <p className="text-sm">Upload a resume to get started with AI review</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resume Selection and Review Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Resume Review & Optimization
          </CardTitle>
          <CardDescription>Get comprehensive AI feedback and generate improved versions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="resume-select">Select Resume</Label>
              <select
                id="resume-select"
                value={selectedResume?.id || ""}
                onChange={(e) => {
                  const resume = resumes.find((r) => r.id === e.target.value)
                  setSelectedResume(resume)
                  if (resume) fetchReview(resume.id)
                }}
                className="w-full p-2 border border-slate-300 rounded-md"
              >
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.filename} ({new Date(resume.created_at).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target-role">Target Role (Optional)</Label>
              <Input
                id="target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Senior Software Engineer"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={generateReview} disabled={loading || !selectedResume} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  {review ? "Re-analyze Resume" : "Analyze Resume"}
                </>
              )}
            </Button>
            {review && (
              <Button onClick={generateImprovedResume} disabled={improvingResume} variant="outline">
                {improvingResume ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Improving...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Generate Improved Version
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Results */}
      {review && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sections">Section Analysis</TabsTrigger>
            <TabsTrigger value="improvements">Action Items</TabsTrigger>
            <TabsTrigger value="before-after">Before & After</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className={`text-3xl font-bold ${getScoreColor(review.overall_score)}`}>
                    {review.overall_score}
                  </div>
                  <p className="text-sm text-slate-600">Overall Score</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <div
                    className={`text-3xl font-bold ${getScoreColor(review.review_data.atsCompatibility?.score || 0)}`}
                  >
                    {review.review_data.atsCompatibility?.score || 0}
                  </div>
                  <p className="text-sm text-slate-600">ATS Score</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <div
                    className={`text-3xl font-bold ${getScoreColor(review.review_data.keywordOptimization?.score || 0)}`}
                  >
                    {review.review_data.keywordOptimization?.score || 0}
                  </div>
                  <p className="text-sm text-slate-600">Keywords</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <div
                    className={`text-3xl font-bold ${getScoreColor(review.review_data.sections?.formatting?.score || 0)}`}
                  >
                    {review.review_data.sections?.formatting?.score || 0}
                  </div>
                  <p className="text-sm text-slate-600">Formatting</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Overall Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700">{review.review_data.overallFeedback}</p>
              </CardContent>
            </Card>

            {review.review_data.atsCompatibility?.issues?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                    ATS Compatibility Issues
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {review.review_data.atsCompatibility.issues.map((issue: string, index: number) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="sections" className="space-y-4">
            {Object.entries(review.review_data.sections || {}).map(([sectionName, sectionData]: [string, any]) => (
              <Card key={sectionName}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="capitalize">{sectionName.replace(/([A-Z])/g, " $1").trim()}</span>
                    <Badge variant={getScoreBadgeVariant(sectionData.score)}>{sectionData.score}/100</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-slate-700">{sectionData.feedback}</p>

                  {sectionData.suggestions && sectionData.suggestions.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Suggestions</h4>
                      <ul className="space-y-1">
                        {sectionData.suggestions.map((suggestion: string, index: number) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                            <ArrowRight className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {sectionData.improvedVersion && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Improved Version</h4>
                      <p className="text-sm text-green-800">{sectionData.improvedVersion}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="improvements" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
                <CardDescription>Prioritized tasks to improve your resume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {review.review_data.actionItems?.map((item: any, index: number) => (
                    <div key={index} className="p-3 border border-slate-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-slate-900">{item.task}</span>
                        <Badge
                          variant={
                            item.priority === "high"
                              ? "destructive"
                              : item.priority === "medium"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {item.priority} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">{item.impact}</p>
                      <Badge variant="outline" className="text-xs">
                        {item.category}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="before-after" className="space-y-4">
            {review.review_data.beforeAfterExample && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Before & After Example
                  </CardTitle>
                  <CardDescription>{review.review_data.beforeAfterExample.section} section improvement</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <h4 className="font-medium text-red-900 mb-2">Before</h4>
                      <p className="text-sm text-red-800">{review.review_data.beforeAfterExample.before}</p>
                    </div>
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">After</h4>
                      <p className="text-sm text-green-800">{review.review_data.beforeAfterExample.after}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Improvements Made</h4>
                    <ul className="space-y-1">
                      {review.review_data.beforeAfterExample.improvements?.map((improvement: string, index: number) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          {improvement}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {improvedResume && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-600" />
                    Complete Improved Resume
                  </CardTitle>
                  <CardDescription>AI-generated optimized version of your resume</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Key Changes Made</h4>
                    <ul className="space-y-1">
                      {improvedResume.keyChanges?.map((change: string, index: number) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-blue-800">
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                          {change}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex gap-3">
                    <Button className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download Improved Resume
                    </Button>
                    <Button variant="outline">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
