"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

interface Resume {
  id: string
  filename: string
  file_url: string
  parsed_content: any
  created_at: string
}

interface ResumeUploadProps {
  userId: string
  existingResumes: Resume[]
}

export function ResumeUpload({ userId, existingResumes }: ResumeUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [resumes, setResumes] = useState<Resume[]>(existingResumes)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")

  const supabase = createBrowserClient()

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]
    if (!allowedTypes.includes(file.type)) {
      setUploadStatus("error")
      return
    }

    setUploading(true)
    setUploadStatus("idle")

    try {
      // Upload to Blob storage
      const formData = new FormData()
      formData.append("file", file)

      const uploadResponse = await fetch("/api/upload-resume", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error("Upload failed")
      }

      const { url, filename } = await uploadResponse.json()

      // Parse the resume
      setParsing(true)
      const parseResponse = await fetch("/api/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: url, filename }),
      })

      if (!parseResponse.ok) {
        throw new Error("Parsing failed")
      }

      const { parsedContent } = await parseResponse.json()

      // Save to database
      const { data: newResume, error } = await supabase
        .from("resumes")
        .insert({
          user_id: userId,
          filename,
          file_url: url,
          parsed_content: parsedContent,
        })
        .select()
        .single()

      if (error) throw error

      setResumes([newResume, ...resumes])
      setUploadStatus("success")
    } catch (error) {
      console.error("Upload error:", error)
      setUploadStatus("error")
    } finally {
      setUploading(false)
      setParsing(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Resume Management
        </CardTitle>
        <CardDescription>Upload your resume for AI-powered analysis and career recommendations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Area */}
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
          <input
            type="file"
            id="resume-upload"
            className="hidden"
            accept=".pdf,.doc,.docx"
            onChange={handleFileUpload}
            disabled={uploading || parsing}
          />
          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center gap-4">
            {uploading || parsing ? (
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
            ) : (
              <Upload className="h-12 w-12 text-slate-400" />
            )}
            <div>
              <p className="text-lg font-medium text-slate-900">
                {uploading ? "Uploading..." : parsing ? "Parsing resume..." : "Upload your resume"}
              </p>
              <p className="text-sm text-slate-500 mt-1">Supports PDF, DOC, and DOCX files up to 10MB</p>
            </div>
          </label>
        </div>

        {/* Status Messages */}
        {uploadStatus === "success" && (
          <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg">
            <CheckCircle className="h-5 w-5" />
            <span>Resume uploaded and parsed successfully!</span>
          </div>
        )}

        {uploadStatus === "error" && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
            <AlertCircle className="h-5 w-5" />
            <span>Upload failed. Please try again with a valid PDF, DOC, or DOCX file.</span>
          </div>
        )}

        {/* Existing Resumes */}
        {resumes.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-slate-900">Your Resumes</h3>
            {resumes.map((resume) => (
              <div key={resume.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-slate-900">{resume.filename}</p>
                    <p className="text-sm text-slate-500">
                      Uploaded {new Date(resume.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Analyze
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
