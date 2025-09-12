"use client";

import { useState } from "react";
import { ResumeUpload } from "@/components/resume-upload";
import { UserProfile } from "@/components/user-profile";
import { SkillAnalysisDashboard } from "@/components/skill-analysis-dashboard";
import { CareerRoadmap } from "@/components/career-roadmap";
import { ResumeReview } from "@/components/resume-review";
import { MockInterview } from "@/components/mock-interview";
import { NavigationSidebar } from "@/components/navigation-sidebar";
import { DashboardOverview } from "@/components/dashboard-overview";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("overview");

  // Mock user data since we removed authentication
  const mockUser = {
    id: "demo-user",
    email: "demo@example.com",
  };

  // Mock data for demonstration
  const profile = {
    full_name: "Demo User",
    current_role: "Software Developer",
    target_role: "Senior Full Stack Developer",
  };

  const resumes: any[] = [];
  const skills: any[] = [];
  const skillGapAnalysis = null;

  const resumeContent = undefined;
  const currentSkills: string[] = [];
  const skillGaps: string[] = [];

  const dashboardMetrics = {
    name: profile?.full_name || "Demo User",
    currentRole: profile?.current_role || "Not specified",
    targetRole: profile?.target_role || "Not specified",
    profileCompleteness: 85,
    skillsCount: 0,
    resumeScore: 0,
    interviewsCompleted: 0,
    coursesInProgress: 2,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="flex">
        <NavigationSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          className="fixed left-0 top-0 h-screen bg-white border-r shadow-sm"
        />

        <div className="flex-1 ml-64">
          <div className="container mx-auto px-6 py-8">
            <div className="mb-8 bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    AI Career Advisor Dashboard
                  </h1>
                  <p className="text-slate-600">
                    Transform your career with personalized AI insights and
                    recommendations
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500">Demo Mode</div>
                  <div className="font-medium">
                    {new Date().toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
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
                  <ResumeUpload
                    userId={mockUser.id}
                    existingResumes={resumes}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <SkillAnalysisDashboard
                    userId={mockUser.id}
                    resumeContent={resumeContent}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <CareerRoadmap
                    userId={mockUser.id}
                    currentSkills={currentSkills}
                    skillGaps={skillGaps}
                  />
                </div>
              </div>

              {/* Sidebar Content */}
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm border">
                  <UserProfile profile={profile} userId={mockUser.id} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <ResumeReview userId={mockUser.id} resumes={resumes} />
                </div>

                <div className="bg-white rounded-lg shadow-sm border">
                  <MockInterview
                    userId={mockUser.id}
                    userSkills={currentSkills}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
