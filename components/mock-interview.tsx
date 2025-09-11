"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  MessageSquare,
  Play,
  SkipForward,
  CheckCircle,
  Clock,
  Mic,
  MicOff,
  RotateCcw,
  TrendingUp,
  AlertCircle,
  Lightbulb,
  Loader2,
} from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface MockInterviewProps {
  userId: string
  userSkills?: string[]
}

interface InterviewSession {
  id: string
  questions_data: any
  status: string
  created_at: string
}

interface QuestionEvaluation {
  questionId: string
  answer: string
  evaluation: any
}

export function MockInterview({ userId, userSkills = [] }: MockInterviewProps) {
  const [sessions, setSessions] = useState<InterviewSession[]>([])
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [evaluations, setEvaluations] = useState<QuestionEvaluation[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [loading, setLoading] = useState(false)
  const [evaluating, setEvaluating] = useState(false)
  const [showSetup, setShowSetup] = useState(false)
  const [setupData, setSetupData] = useState({
    targetRole: "",
    experienceLevel: "intermediate",
    interviewType: "general",
  })

  const supabase = createBrowserClient()

  useEffect(() => {
    fetchSessions()
  }, [userId])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const fetchSessions = async () => {
    try {
      const { data, error } = await supabase
        .from("mock_interviews")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setSessions(data || [])
    } catch (error) {
      console.error("Error fetching sessions:", error)
    }
  }

  const createNewSession = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/generate-interview-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          targetRole: setupData.targetRole,
          experienceLevel: setupData.experienceLevel,
          interviewType: setupData.interviewType,
          skills: userSkills,
        }),
      })

      if (!response.ok) throw new Error("Session creation failed")

      const result = await response.json()
      await fetchSessions()
      setActiveSession({ ...result.session, id: result.sessionId })
      setCurrentQuestionIndex(0)
      setEvaluations([])
      setShowSetup(false)
    } catch (error) {
      console.error("Session creation error:", error)
    } finally {
      setLoading(false)
    }
  }

  const evaluateAnswer = async () => {
    if (!activeSession || !currentAnswer.trim()) return

    setEvaluating(true)
    try {
      const currentQuestion = activeSession.questions_data.questions[currentQuestionIndex]
      const response = await fetch("/api/evaluate-interview-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion.question,
          answer: currentAnswer,
          questionData: currentQuestion,
          targetRole: setupData.targetRole,
        }),
      })

      if (!response.ok) throw new Error("Evaluation failed")

      const result = await response.json()
      const newEvaluation: QuestionEvaluation = {
        questionId: currentQuestion.id,
        answer: currentAnswer,
        evaluation: result.evaluation,
      }

      setEvaluations([...evaluations, newEvaluation])
      setCurrentAnswer("")
      setTimeElapsed(0)
    } catch (error) {
      console.error("Evaluation error:", error)
    } finally {
      setEvaluating(false)
    }
  }

  const nextQuestion = () => {
    if (activeSession && currentQuestionIndex < activeSession.questions_data.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setCurrentAnswer("")
      setTimeElapsed(0)
      setIsRecording(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getOverallScore = () => {
    if (evaluations.length === 0) return 0
    const totalScore = evaluations.reduce((sum, evaluation) => sum + evaluation.evaluation.evaluation.overallScore, 0)
    return Math.round(totalScore / evaluations.length)
  }

  const currentQuestion = activeSession?.questions_data.questions[currentQuestionIndex]
  const currentEvaluation = evaluations.find((evaluation) => evaluation.questionId === currentQuestion?.id)

  if (sessions.length === 0 && !showSetup) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Mock Interview Practice
          </CardTitle>
          <CardDescription>Practice interviews with AI-powered feedback and evaluation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 mb-4">No interview sessions yet</p>
            <Button onClick={() => setShowSetup(true)}>
              <Play className="h-4 w-4 mr-2" />
              Start Mock Interview
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (showSetup) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Setup Mock Interview
          </CardTitle>
          <CardDescription>Configure your interview session for personalized questions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="target-role">Target Role</Label>
            <Input
              id="target-role"
              value={setupData.targetRole}
              onChange={(e) => setSetupData({ ...setupData, targetRole: e.target.value })}
              placeholder="e.g., Senior Software Engineer, Product Manager"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience-level">Experience Level</Label>
            <select
              id="experience-level"
              value={setupData.experienceLevel}
              onChange={(e) => setSetupData({ ...setupData, experienceLevel: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-md"
            >
              <option value="entry">Entry Level (0-2 years)</option>
              <option value="intermediate">Intermediate (3-5 years)</option>
              <option value="senior">Senior (6-10 years)</option>
              <option value="lead">Lead/Principal (10+ years)</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="interview-type">Interview Type</Label>
            <select
              id="interview-type"
              value={setupData.interviewType}
              onChange={(e) => setSetupData({ ...setupData, interviewType: e.target.value })}
              className="w-full p-2 border border-slate-300 rounded-md"
            >
              <option value="general">General Interview</option>
              <option value="technical">Technical Interview</option>
              <option value="behavioral">Behavioral Interview</option>
              <option value="system_design">System Design</option>
              <option value="leadership">Leadership Interview</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button onClick={createNewSession} disabled={loading || !setupData.targetRole} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start Interview
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setShowSetup(false)}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Interview Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                {activeSession ? "Interview in Progress" : "Mock Interview Practice"}
              </CardTitle>
              <CardDescription>
                {activeSession
                  ? `Question ${currentQuestionIndex + 1} of ${activeSession.questions_data.questions.length}`
                  : "Practice interviews with AI feedback"}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {activeSession && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatTime(timeElapsed)}
                </Badge>
              )}
              <Button onClick={() => setShowSetup(true)} size="sm">
                <Play className="h-4 w-4 mr-2" />
                New Interview
              </Button>
            </div>
          </div>
          {activeSession && (
            <div className="mt-4">
              <Progress
                value={((currentQuestionIndex + 1) / activeSession.questions_data.questions.length) * 100}
                className="w-full"
              />
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Current Question */}
      {activeSession && currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Question {currentQuestionIndex + 1}</span>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{currentQuestion.category}</Badge>
                <Badge variant={currentQuestion.difficulty === "hard" ? "destructive" : "secondary"}>
                  {currentQuestion.difficulty}
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-lg text-slate-900">{currentQuestion.question}</p>
              {currentQuestion.timeLimit && (
                <p className="text-sm text-slate-600 mt-2">Suggested time: {currentQuestion.timeLimit} minutes</p>
              )}
            </div>

            {!currentEvaluation ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRecording(!isRecording)}
                    className={isRecording ? "bg-red-50 border-red-200" : ""}
                  >
                    {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    {isRecording ? "Stop" : "Start"} Recording
                  </Button>
                  <span className="text-sm text-slate-600">Time: {formatTime(timeElapsed)}</span>
                </div>

                <Textarea
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  rows={6}
                  className="w-full"
                />

                <div className="flex gap-3">
                  <Button onClick={evaluateAnswer} disabled={evaluating || !currentAnswer.trim()} className="flex-1">
                    {evaluating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Evaluating Answer...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submit Answer
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={nextQuestion}>
                    <SkipForward className="h-4 w-4 mr-2" />
                    Skip Question
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Answer Evaluation */}
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-green-900">Your Answer</h4>
                    <Badge variant="default" className="bg-green-600">
                      Score: {currentEvaluation.evaluation.evaluation.overallScore}/100
                    </Badge>
                  </div>
                  <p className="text-sm text-green-800 mb-3">{currentEvaluation.answer}</p>
                  <p className="text-sm text-green-700">{currentEvaluation.evaluation.evaluation.overallFeedback}</p>
                </div>

                {/* Detailed Feedback */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {currentEvaluation.evaluation.evaluation.strengths?.map((strength: string, index: number) => (
                          <li key={index} className="text-sm text-slate-600">
                            • {strength}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        Areas for Improvement
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-1">
                        {currentEvaluation.evaluation.evaluation.areasForImprovement?.map(
                          (area: string, index: number) => (
                            <li key={index} className="text-sm text-slate-600">
                              • {area}
                            </li>
                          ),
                        )}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {/* Improved Answer Suggestion */}
                {currentEvaluation.evaluation.improvedAnswer && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      Improved Answer Suggestion
                    </h4>
                    <p className="text-sm text-blue-800 mb-2">
                      {currentEvaluation.evaluation.improvedAnswer.suggestion}
                    </p>
                    <p className="text-xs text-blue-700">{currentEvaluation.evaluation.improvedAnswer.explanation}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button onClick={nextQuestion} className="flex-1">
                    {currentQuestionIndex < activeSession.questions_data.questions.length - 1 ? (
                      <>
                        <SkipForward className="h-4 w-4 mr-2" />
                        Next Question
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Complete Interview
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEvaluations(evaluations.filter((evaluation) => evaluation.questionId !== currentQuestion.id))
                      setCurrentAnswer("")
                    }}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Retry Question
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Interview Summary */}
      {evaluations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Interview Performance Summary
            </CardTitle>
            <CardDescription>Overall performance across all answered questions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <div className="text-3xl font-bold text-slate-900">{getOverallScore()}</div>
                <p className="text-sm text-slate-600">Overall Score</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <div className="text-3xl font-bold text-slate-900">{evaluations.length}</div>
                <p className="text-sm text-slate-600">Questions Answered</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <div className="text-3xl font-bold text-slate-900">
                  {Math.round(
                    evaluations.reduce((sum, evaluation) => sum + evaluation.evaluation.categoryScores.clarity, 0) /
                      evaluations.length,
                  )}
                </div>
                <p className="text-sm text-slate-600">Avg Clarity</p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <div className="text-3xl font-bold text-slate-900">
                  {Math.round(
                    evaluations.reduce((sum, evaluation) => sum + evaluation.evaluation.categoryScores.depth, 0) /
                      evaluations.length,
                  )}
                </div>
                <p className="text-sm text-slate-600">Avg Depth</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-slate-900">Question Performance</h4>
              {evaluations.map((evaluation, index) => {
                const question = activeSession?.questions_data.questions.find(
                  (q: any) => q.id === evaluation.questionId,
                )
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm text-slate-900">Question {index + 1}</p>
                      <p className="text-xs text-slate-600">{question?.category}</p>
                    </div>
                    <Badge variant={evaluation.evaluation.evaluation.overallScore >= 70 ? "default" : "secondary"}>
                      {evaluation.evaluation.evaluation.overallScore}/100
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
