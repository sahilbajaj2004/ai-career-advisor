import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  Target,
  BookOpen,
  MessageSquare,
  Star,
  Clock,
} from "lucide-react";

interface DashboardOverviewProps {
  userProfile: {
    name: string;
    currentRole: string;
    targetRole: string;
    profileCompleteness: number;
    skillsCount: number;
    resumeScore: number;
    interviewsCompleted: number;
    coursesInProgress: number;
  };
  onTabChange?: (tab: string) => void;
}

export function DashboardOverview({ userProfile, onTabChange }: DashboardOverviewProps) {
  const stats = [
    {
      title: "Profile Completeness",
      value: `${userProfile.profileCompleteness}%`,
      progress: userProfile.profileCompleteness,
      icon: Target,
      color: "text-blue-600",
    },
    {
      title: "Skills Identified",
      value: userProfile.skillsCount.toString(),
      icon: Star,
      color: "text-green-600",
    },
    {
      title: "Resume Score",
      value: `${userProfile.resumeScore}/100`,
      progress: userProfile.resumeScore,
      icon: TrendingUp,
      color: "text-purple-600",
    },
    {
      title: "Mock Interviews",
      value: userProfile.interviewsCompleted.toString(),
      icon: MessageSquare,
      color: "text-orange-600",
    },
    {
      title: "Active Courses",
      value: userProfile.coursesInProgress.toString(),
      icon: BookOpen,
      color: "text-indigo-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {userProfile.name}!
        </h2>
        <p className="text-gray-600 mb-4">
          Current Role:{" "}
          <Badge variant="secondary">{userProfile.currentRole}</Badge>
          {" → "}
          Target Role: <Badge variant="outline">{userProfile.targetRole}</Badge>
        </p>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="h-4 w-4" />
          Last updated:{" "}
          {new Date().toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {stat.value}
              </div>
              {stat.progress !== undefined && (
                <Progress value={stat.progress} className="h-2" />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Continue your career development journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button 
              onClick={() => onTabChange?.("skills")}
              className="p-4 text-left border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                </div>
                <span className="font-medium">Analyze Skills</span>
              </div>
              <p className="text-sm text-gray-600">
                Get AI insights on your skill gaps
              </p>
            </button>

            <button 
              onClick={() => onTabChange?.("roadmap")}
              className="p-4 text-left border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <BookOpen className="h-4 w-4 text-green-600" />
                </div>
                <span className="font-medium">View Roadmap</span>
              </div>
              <p className="text-sm text-gray-600">
                Check your learning progress
              </p>
            </button>

            <button 
              onClick={() => onTabChange?.("interview")}
              className="p-4 text-left border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <MessageSquare className="h-4 w-4 text-purple-600" />
                </div>
                <span className="font-medium">Practice Interview</span>
              </div>
              <p className="text-sm text-gray-600">
                Improve your interview skills
              </p>
            </button>

            <button 
              onClick={() => onTabChange?.("resume")}
              className="p-4 text-left border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Target className="h-4 w-4 text-orange-600" />
                </div>
                <span className="font-medium">Review Resume</span>
              </div>
              <p className="text-sm text-gray-600">
                Optimize your resume with AI
              </p>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
