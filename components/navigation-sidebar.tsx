"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Home, Upload, Brain, Map, FileText, MessageSquare, Settings, LogOut, User } from "lucide-react"

interface NavigationSidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  className?: string
}

export function NavigationSidebar({ activeTab, onTabChange, className }: NavigationSidebarProps) {
  const navigationItems = [
    {
      id: "overview",
      label: "Overview",
      icon: Home,
      description: "Dashboard home",
    },
    {
      id: "profile",
      label: "Profile",
      icon: User,
      description: "Personal information",
    },
    {
      id: "upload",
      label: "Resume Upload",
      icon: Upload,
      description: "Upload and parse resume",
    },
    {
      id: "skills",
      label: "Skills Analysis",
      icon: Brain,
      description: "AI-powered skill insights",
    },
    {
      id: "roadmap",
      label: "Career Roadmap",
      icon: Map,
      description: "Personalized learning path",
    },
    {
      id: "review",
      label: "Resume Review",
      icon: FileText,
      description: "AI resume optimization",
    },
    {
      id: "interview",
      label: "Mock Interview",
      icon: MessageSquare,
      description: "Practice interviews",
    },
  ]

  return (
    <div className={cn("pb-12 w-64", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">AI Career Advisor</h2>
            <p className="text-sm text-gray-600">Transform your career with AI</p>
          </div>

          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="space-y-1">
              {navigationItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-auto p-3",
                    activeTab === item.id && "bg-blue-50 text-blue-700 border-blue-200",
                  )}
                  onClick={() => onTabChange(item.id)}
                >
                  <item.icon className="h-4 w-4" />
                  <div className="text-left">
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </ScrollArea>

          <div className="mt-6 pt-6 border-t space-y-1">
            <Button variant="ghost" className="w-full justify-start gap-3">
              <Settings className="h-4 w-4" />
              Settings
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
