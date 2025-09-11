"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Map, Target, BookOpen, Code, Award, Clock, Loader2, CheckCircle, ArrowRight } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface CareerRoadmapProps {
  userId: string
  currentSkills?: string[]
  skillGaps?: any[]
}

interface Roadmap {
  id: string
  target_role: string
  roadmap_data: any
  timeframe: string
  status: string
  created_at: string
}

export function CareerRoadmap({ userId, currentSkills = [], skillGaps = [] }: CareerRoadmapProps) {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [activeRoadmap, setActiveRoadmap] = useState<Roadmap | null>(null)
  const [courseRecommendations, setCourseRecommendations] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [courseLoading, setCourseLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    targetRole: "",
    timeframe: "12 months",
    careerGoals: "",
  })

  const supabase = createBrowserClient()

  useEffect(() => {
    fetchRoadmaps()
  }, [userId])

  const fetchRoadmaps = async () => {
    try {
      const { data, error } = await supabase
        .from("career_paths")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setRoadmaps(data || [])
      if (data && data.length > 0) {
        setActiveRoadmap(data[0])
      }
    } catch (error) {
      console.error("Error fetching roadmaps:", error)
    }
  }

  const generateRoadmap = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          targetRole: formData.targetRole,
          timeframe: formData.timeframe,
          currentSkills,
          skillGaps,
          careerGoals: formData.careerGoals,
        }),
      })

      if (!response.ok) throw new Error("Roadmap generation failed")

      const result = await response.json()
      await fetchRoadmaps()
      setShowCreateForm(false)
      setFormData({ targetRole: "", timeframe: "12 months", careerGoals: "" })
    } catch (error) {
      console.error("Roadmap generation error:", error)
    } finally {
      setLoading(false)
    }
  }

  const getCourseRecommendations = async () => {
    if (!activeRoadmap) return

    setCourseLoading(true)
    try {
      const allSkills = activeRoadmap.roadmap_data.phases?.flatMap((phase: any) => phase.skills) || []
      const response = await fetch("/api/course-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: allSkills,
          experienceLevel: "intermediate",
          budget: "flexible",
          timeCommitment: "5-10 hours per week",
        }),
      })

      if (!response.ok) throw new Error("Course recommendation failed")

      const result = await response.json()
      setCourseRecommendations(result.recommendations)
    } catch (error) {
      console.error("Course recommendation error:", error)
    } finally {
      setCourseLoading(false)
    }
  }

  if (roadmaps.length === 0 && !showCreateForm) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-blue-600" />
            Career Roadmap
          </CardTitle>
          <CardDescription>Get a personalized career development plan with courses and projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Map className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 mb-4">No career roadmap created yet</p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Target className="h-4 w-4 mr-2" />
              Create Career Roadmap
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (showCreateForm) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Create Career Roadmap
          </CardTitle>
          <CardDescription>Tell us about your career goals to generate a personalized roadmap</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="targetRole">Target Role</Label>
            <Input
              id="targetRole"
              value={formData.targetRole}
              onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
              placeholder="e.g., Senior Software Engineer, Product Manager, Data Scientist"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeframe">Timeframe</Label>
            <select
              id="timeframe"
              value={formData.timeframe}
              onChange={(e) => setFormData({ ...formData, timeframe: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-md"
            >
              <option value="6 months">6 months</option>
              <option value="12 months">12 months</option>
              <option value="18 months">18 months</option>
              <option value="24 months">24 months</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="careerGoals">Career Goals (Optional)</Label>
            <Textarea
              id="careerGoals"
              value={formData.careerGoals}
              onChange={(e) => setFormData({ ...formData, careerGoals: e.target.value })}
              placeholder="Describe your career aspirations, preferred industries, or specific goals..."
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={generateRoadmap} disabled={loading || !formData.targetRole} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Roadmap...
                </>
              ) : (
                <>
                  <Map className="h-4 w-4 mr-2" />
                  Generate Roadmap
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setShowCreateForm(false)}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Roadmap Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Map className="h-5 w-5 text-blue-600" />
                {activeRoadmap?.roadmap_data?.roadmap?.title || "Career Roadmap"}
              </CardTitle>
              <CardDescription>
                Target: {activeRoadmap?.target_role} • Duration: {activeRoadmap?.timeframe}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={getCourseRecommendations} disabled={courseLoading} variant="outline" size="sm">
                {courseLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
              </Button>
              <Button onClick={() => setShowCreateForm(true)} size="sm">
                <Target className="h-4 w-4 mr-2" />
                New Roadmap
              </Button>
            </div>
          </div>
        </CardHeader>
        {activeRoadmap?.roadmap_data?.roadmap?.description && (
          <CardContent>
            <p className="text-slate-600">{activeRoadmap.roadmap_data.roadmap.description}</p>
          </CardContent>
        )}
      </Card>

      {/* Roadmap Content */}
      {activeRoadmap && (
        <Tabs defaultValue="phases" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="phases">Learning Phases</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="milestones">Milestones</TabsTrigger>
          </TabsList>

          <TabsContent value="phases" className="space-y-4">
            {activeRoadmap.roadmap_data.phases?.map((phase: any, index: number) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {phase.phase}
                    </div>
                    {phase.title}
                    <Badge variant="outline">{phase.duration}</Badge>
                  </CardTitle>
                  <CardDescription>{phase.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Skills to Develop</h4>
                    <div className="flex flex-wrap gap-2">
                      {phase.skills?.map((skill: string, skillIndex: number) => (
                        <Badge key={skillIndex} variant="secondary">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-900 mb-2">Key Milestones</h4>
                    <ul className="space-y-1">
                      {phase.milestones?.map((milestone: string, milestoneIndex: number) => (
                        <li key={milestoneIndex} className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          {milestone}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {phase.courses && phase.courses.length > 0 && (
                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Recommended Courses</h4>
                      <div className="space-y-2">
                        {phase.courses.slice(0, 3).map((course: any, courseIndex: number) => (
                          <div key={courseIndex} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                            <div>
                              <p className="font-medium text-sm">{course.title}</p>
                              <p className="text-xs text-slate-600">
                                {course.provider} • {course.duration}
                              </p>
                            </div>
                            <Badge variant={course.priority === "high" ? "default" : "secondary"}>
                              {course.priority}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="courses" className="space-y-4">
            {courseRecommendations ? (
              <div className="space-y-4">
                {courseRecommendations.recommendations?.map((skillRec: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{skillRec.skill}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {skillRec.courses?.slice(0, 3).map((course: any, courseIndex: number) => (
                          <div key={courseIndex} className="p-3 border border-slate-200 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-medium text-slate-900">{course.title}</h4>
                                <p className="text-sm text-slate-600">
                                  {course.provider} • {course.level} • {course.duration}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant={course.cost === "free" ? "secondary" : "outline"}>{course.cost}</Badge>
                                <Progress value={course.matchScore} className="w-16 h-2" />
                              </div>
                            </div>
                            <p className="text-sm text-slate-600 mb-2">{course.description}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-1">
                                {course.keyTopics?.slice(0, 3).map((topic: string, topicIndex: number) => (
                                  <Badge key={topicIndex} variant="outline" className="text-xs">
                                    {topic}
                                  </Badge>
                                ))}
                              </div>
                              {course.certificate && (
                                <Badge variant="secondary" className="text-xs">
                                  <Award className="h-3 w-3 mr-1" />
                                  Certificate
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <p className="text-slate-500 mb-4">Get personalized course recommendations</p>
                  <Button onClick={getCourseRecommendations} disabled={courseLoading}>
                    {courseLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Finding Courses...
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-4 w-4 mr-2" />
                        Get Course Recommendations
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="projects" className="space-y-4">
            {activeRoadmap.roadmap_data.phases?.map((phase: any, phaseIndex: number) =>
              phase.projects?.map((project: any, projectIndex: number) => (
                <Card key={`${phaseIndex}-${projectIndex}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Code className="h-5 w-5 text-green-600" />
                      {project.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4">
                      <span>Phase {phase.phase}</span>
                      <Badge variant="outline">{project.difficulty}</Badge>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {project.estimatedTime}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-slate-600">{project.description}</p>

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Skills Practiced</h4>
                      <div className="flex flex-wrap gap-2">
                        {project.skills?.map((skill: string, skillIndex: number) => (
                          <Badge key={skillIndex} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-slate-900 mb-2">Deliverables</h4>
                      <ul className="space-y-1">
                        {project.deliverables?.map((deliverable: string, deliverableIndex: number) => (
                          <li key={deliverableIndex} className="flex items-center gap-2 text-sm text-slate-600">
                            <ArrowRight className="h-4 w-4 text-blue-600" />
                            {deliverable}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              )),
            )}
          </TabsContent>

          <TabsContent value="milestones" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Key Career Milestones</CardTitle>
                <CardDescription>Track your progress toward your career goals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activeRoadmap.roadmap_data.keyMilestones?.map((milestone: any, index: number) => (
                    <div key={index} className="flex items-start gap-4 p-3 border border-slate-200 rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold mt-1">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900">{milestone.milestone}</h4>
                        <p className="text-sm text-slate-600 mt-1">Target: {milestone.timeframe}</p>
                        <p className="text-sm text-slate-500 mt-1">Success metric: {milestone.measurable}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
