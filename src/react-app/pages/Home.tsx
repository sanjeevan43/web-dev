import { useState, useEffect } from "react";
import { Sparkles, Download, FileCode, History, Trash2 } from "lucide-react";
import GenerateSection from "@/react-app/components/GenerateSection";
import FileExplorer from "@/react-app/components/FileExplorer";
import CodePreview from "@/react-app/components/CodePreview";
import ProjectHistory from "@/react-app/components/ProjectHistory";
import Toast from "@/react-app/components/Toast";
import type { Framework } from "@/shared/types";

export default function Home() {
  const [instructions, setInstructions] = useState("");
  const [framework, setFramework] = useState<Framework>("vanilla");
  const [files, setFiles] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleGenerate = async () => {
    if (!instructions.trim()) {
      showToast("Please enter instructions", "error");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instructions, framework }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate website");
      }

      const data = await response.json();
      setFiles(data.files);
      
      const fileNames = Object.keys(data.files);
      if (fileNames.length > 0) {
        setSelectedFile(fileNames[0]);
      }

      showToast("Website generated successfully!");
    } catch (error) {
      console.error("Generation error:", error);
      showToast(error instanceof Error ? error.message : "Failed to generate website", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (Object.keys(files).length === 0) {
      showToast("No files to download", "error");
      return;
    }

    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      Object.entries(files).forEach(([path, content]) => {
        zip.file(path, content);
      });

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "website.zip";
      a.click();
      URL.revokeObjectURL(url);

      showToast("Website downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      showToast("Failed to download website", "error");
    }
  };

  const handleSave = async () => {
    if (Object.keys(files).length === 0) {
      showToast("No project to save", "error");
      return;
    }

    const title = prompt("Enter a title for this project:");
    if (!title) return;

    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          instructions,
          framework,
          files,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save project");
      }

      showToast("Project saved successfully!");
    } catch (error) {
      console.error("Save error:", error);
      showToast("Failed to save project", "error");
    }
  };

  const handleLoadProject = (project: any) => {
    setInstructions(project.instructions);
    setFramework(project.framework);
    setFiles(project.files);
    
    const fileNames = Object.keys(project.files);
    if (fileNames.length > 0) {
      setSelectedFile(fileNames[0]);
    }
    
    setShowHistory(false);
    showToast("Project loaded successfully!");
  };

  const handleClear = () => {
    if (Object.keys(files).length > 0 && !confirm("Are you sure you want to clear the current project?")) {
      return;
    }
    
    setInstructions("");
    setFramework("vanilla");
    setFiles({});
    setSelectedFile(null);
    showToast("Project cleared");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="border-b border-purple-800/30 bg-slate-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CodeForge</h1>
                <p className="text-sm text-purple-300">AI Website Builder</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-white border border-purple-500/30 transition-all"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showHistory ? (
          <ProjectHistory onLoadProject={handleLoadProject} onClose={() => setShowHistory(false)} />
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <GenerateSection
                instructions={instructions}
                framework={framework}
                isGenerating={isGenerating}
                onInstructionsChange={setInstructions}
                onFrameworkChange={setFramework}
                onGenerate={handleGenerate}
              />

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleDownload}
                  disabled={Object.keys(files).length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/20"
                >
                  <Download className="w-4 h-4" />
                  Download ZIP
                </button>

                <button
                  onClick={handleSave}
                  disabled={Object.keys(files).length === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-white border border-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileCode className="w-4 h-4" />
                  Save Project
                </button>

                <button
                  onClick={handleClear}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-red-900/50 text-white border border-purple-500/30 hover:border-red-500/50 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
              </div>

              <FileExplorer
                files={files}
                selectedFile={selectedFile}
                onSelectFile={setSelectedFile}
              />
            </div>

            {/* Right Column */}
            <div>
              <CodePreview
                files={files}
                selectedFile={selectedFile}
              />
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
