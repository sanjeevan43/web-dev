import { useEffect, useState } from "react";
import { History, Loader2, X, Clock, Code } from "lucide-react";

interface Project {
  id: number;
  title: string;
  instructions: string;
  framework: string;
  files: Record<string, string>;
  created_at: string;
}

interface ProjectHistoryProps {
  onLoadProject: (project: Project) => void;
  onClose: () => void;
}

export default function ProjectHistory({ onLoadProject, onClose }: ProjectHistoryProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/history");
      if (!response.ok) throw new Error("Failed to load projects");

      const data = await response.json();
      setProjects(data.projects);
    } catch (error) {
      console.error("Load projects error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <History className="w-5 h-5 text-purple-400" />
          Project History
        </h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-white border border-purple-500/30 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No saved projects yet</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => onLoadProject(project)}
              className="w-full text-left p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 border border-purple-500/20 hover:border-purple-500/40 transition-all group"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-white group-hover:text-purple-300 transition-colors">
                  {project.title}
                </h3>
                <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {project.framework}
                </span>
              </div>
              
              <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                {project.instructions}
              </p>
              
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(project.created_at)}
                </div>
                <div className="flex items-center gap-1">
                  <Code className="w-3 h-3" />
                  {Object.keys(project.files).length} files
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
