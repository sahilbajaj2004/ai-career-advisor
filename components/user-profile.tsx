"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { User, Edit3, Save, X } from "lucide-react";

interface UserProfile {
  id?: string;
  full_name?: string;
  current_role?: string;
  experience_level?: string;
  career_goals?: string;
  linkedin_url?: string;
}

interface UserProfileProps {
  profile: UserProfile | null;
  userId: string;
}

export function UserProfile({ profile, userId }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(!profile?.full_name);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || "",
    current_role: profile?.current_role || "",
    experience_level: profile?.experience_level || "mid",
    career_goals: profile?.career_goals || "",
    linkedin_url: profile?.linkedin_url || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Since we removed Supabase auth, just update local state
      console.log("Would save profile:", formData);

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setIsEditing(false);
    } catch (error) {
      console.error("Save error:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      full_name: profile?.full_name || "",
      current_role: profile?.current_role || "",
      experience_level: profile?.experience_level || "mid",
      career_goals: profile?.career_goals || "",
      linkedin_url: profile?.linkedin_url || "",
    });
    setIsEditing(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Profile
          </div>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <Edit3 className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
        <CardDescription>
          Complete your profile for personalized recommendations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isEditing ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
                placeholder="Enter your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="current_role">Current Role</Label>
              <Input
                id="current_role"
                value={formData.current_role}
                onChange={(e) =>
                  setFormData({ ...formData, current_role: e.target.value })
                }
                placeholder="e.g., Software Engineer"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_level">Experience Level</Label>
              <select
                id="experience_level"
                value={formData.experience_level}
                onChange={(e) =>
                  setFormData({ ...formData, experience_level: e.target.value })
                }
                className="w-full p-2 border border-slate-300 rounded-md"
              >
                <option value="entry">Entry Level (0-2 years)</option>
                <option value="mid">Mid Level (3-5 years)</option>
                <option value="senior">Senior Level (6-10 years)</option>
                <option value="lead">Lead/Principal (10+ years)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="career_goals">Career Goals</Label>
              <Textarea
                id="career_goals"
                value={formData.career_goals}
                onChange={(e) =>
                  setFormData({ ...formData, career_goals: e.target.value })
                }
                placeholder="Describe your career aspirations..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn Profile</Label>
              <Input
                id="linkedin_url"
                value={formData.linkedin_url}
                onChange={(e) =>
                  setFormData({ ...formData, linkedin_url: e.target.value })
                }
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button onClick={handleSave} disabled={saving} className="flex-1">
                {saving ? (
                  <>
                    <Save className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div>
              <p className="font-medium text-slate-900">
                {formData.full_name || "Name not set"}
              </p>
              <p className="text-sm text-slate-600">
                {formData.current_role || "Role not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700">
                Experience Level
              </p>
              <p className="text-sm text-slate-600 capitalize">
                {formData.experience_level}
              </p>
            </div>

            {formData.career_goals && (
              <div>
                <p className="text-sm font-medium text-slate-700">
                  Career Goals
                </p>
                <p className="text-sm text-slate-600">
                  {formData.career_goals}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
