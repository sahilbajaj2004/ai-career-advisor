import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ResumeUpload } from "@/components/resume-upload"
import { UserProfile } from "@/components/user-profile"
import { SkillAnalysisDashboard } from "@/components/skill-analysis-dashboard"
import { CareerRoadmap } from "@/components/career-roadmap"
import { ResumeReview } from "@/components/resume-review"
import { MockInterview } from "@/components/mock-interview"
import { NavigationSidebar } from "@/components/navigation-sidebar"
import { DashboardOverview } from "@/components/dashboard-overview"

export default async function DashboardPage() {
  const supabase = createServerClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get user profile and resume data
  const { data: profile } = await supabase.from("user_profiles").select("*").eq("user_id", user.id).single()

  const { data: resumes } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Get skills and skill gaps for roadmap
  const { data: skills } = await supabase.from("user_skills").select("*").eq("user_id", user.id)

  const { data: skillGapAnalysis } = await supabase
    .from("skill_gap_analyses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single()

  // Get the latest resume content for analysis
  const latestResume = resumes?.[0]
  const resumeContent = latestResume?.parsed_content
    ? `${latestResume.parsed_content.summary || ""} 
     ${latestResume.parsed_content.experience?.map((exp: any) => exp.description).join(" ") || ""}
     ${latestResume.parsed_content.skills?.join(" ") || ""}`
    : undefined

  const currentSkills = skills?.map((skill) => skill.name) || []
  const skillGaps = skillGapAnalysis?.analysis_data?.skillGaps || []

  const dashboardMetrics = {
    name: profile?.full_name || user.email?.split("@")[0] || "User",
    currentRole: profile?.current_role || "Not specified",
    targetRole: profile?.target_role || "Not specified",
    profileCompleteness: profile ? 85 : 20,
    skillsCount: skills?.length || 0,
    resumeScore: latestResume ? 78 : 0,
    interviewsCompleted: 0, // This would come from interview history
    coursesInProgress: 2, // This would come from course tracking
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex">
        <NavigationSidebar
          activeTab="overview"
          onTabChange={() => {}}
          className="fixed left-0 top-0 h-screen bg-white border-r shadow-sm"
        />

        <div className="flex-1 ml-64">
          <div className="container mx-auto px-6 py-8">
            <div className="mb-8 bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">AI Career Advisor Dashboard</h1>
                  <p className="text-slate-600">
                    Transform your career with personalized AI insights and recommendations
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500">Last login</div>
                  <div className="font-medium">{new Date().toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <DashboardOverview userProfile={dashboardMetrics} />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Main Content Area */}
              <div className="xl:col-span-2 space-y-8">
                <div className="bg-white rounded-lg shadow-sm border">
                  <ResumeUpload userId={user.id} existingResumes={resumes || []} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <SkillAnalysisDashboard userId={user.id} resumeContent={resumeContent} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <CareerRoadmap userId={user.id} currentSkills={currentSkills} skillGaps={skillGaps} />
                </div>
              </div>

              {/* Sidebar Content */}
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm border">
                  <UserProfile profile={profile} userId={user.id} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <ResumeReview userId={user.id} resumes={resumes || []} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <MockInterview userId={user.id} userSkills={currentSkills} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
