import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Upload, Brain, FileText, MessageSquare, BookOpen } from "lucide-react"

interface ActivityItem {
  id: string
  type: "resume_upload" | "skill_analysis" | "resume_review" | "mock_interview" | "course_started"
  title: string
  description: string
  timestamp: string
  status?: "success" | "pending" | "error"
}

interface ActivityFeedProps {
  activities: ActivityItem[]
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case "resume_upload":
        return <Upload className="h-4 w-4 text-blue-600" />
      case "skill_analysis":
        return <Brain className="h-4 w-4 text-purple-600" />
      case "resume_review":
        return <FileText className="h-4 w-4 text-green-600" />
      case "mock_interview":
        return <MessageSquare className="h-4 w-4 text-orange-600" />
      case "course_started":
        return <BookOpen className="h-4 w-4 text-indigo-600" />
      default:
        return <Activity className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusBadge = (status?: string) => {
    if (!status) return null

    const colors = {
      success: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      error: "bg-red-100 text-red-800",
    }

    return <Badge className={colors[status as keyof typeof colors]}>{status}</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>Your latest career development activities</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No recent activity. Start by uploading your resume!
            </p>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                <div className="p-2 bg-gray-50 rounded-lg">{getActivityIcon(activity.type)}</div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{activity.title}</h4>
                    {getStatusBadge(activity.status)}
                  </div>

                  <p className="text-sm text-gray-600">{activity.description}</p>

                  <p className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
