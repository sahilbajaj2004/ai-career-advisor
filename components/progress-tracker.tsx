import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, Clock, Target } from "lucide-react"

interface ProgressTrackerProps {
  milestones: {
    id: string
    title: string
    description: string
    status: "completed" | "in-progress" | "pending"
    progress: number
    dueDate?: string
  }[]
}

export function ProgressTracker({ milestones }: ProgressTrackerProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "in-progress":
        return <Clock className="h-5 w-5 text-blue-600" />
      default:
        return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Career Progress
        </CardTitle>
        <CardDescription>Track your journey towards your career goals</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {milestones.map((milestone, index) => (
            <div key={milestone.id} className="flex items-start gap-4 p-4 border rounded-lg">
              <div className="mt-1">{getStatusIcon(milestone.status)}</div>

              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">{milestone.title}</h4>
                  <Badge className={getStatusColor(milestone.status)}>{milestone.status.replace("-", " ")}</Badge>
                </div>

                <p className="text-sm text-gray-600">{milestone.description}</p>

                {milestone.status === "in-progress" && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{milestone.progress}%</span>
                    </div>
                    <Progress value={milestone.progress} className="h-2" />
                  </div>
                )}

                {milestone.dueDate && (
                  <p className="text-xs text-gray-500">Due: {new Date(milestone.dueDate).toLocaleDateString()}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
