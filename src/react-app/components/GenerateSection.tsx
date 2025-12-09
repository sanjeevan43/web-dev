import { Sparkles, Loader2 } from "lucide-react";
import type { Framework } from "@/shared/types";

interface GenerateSectionProps {
  instructions: string;
  framework: Framework;
  isGenerating: boolean;
  onInstructionsChange: (value: string) => void;
  onFrameworkChange: (value: Framework) => void;
  onGenerate: () => void;
}

export default function GenerateSection({
  instructions,
  framework,
  isGenerating,
  onInstructionsChange,
  onFrameworkChange,
  onGenerate,
}: GenerateSectionProps) {
  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-purple-400" />
        Generate Website
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-purple-200 mb-2">
            Instructions
          </label>
          <textarea
            value={instructions}
            onChange={(e) => onInstructionsChange(e.target.value)}
            placeholder="Describe the website you want to build... (e.g., 'Create a modern portfolio website with a hero section, about section, and contact form')"
            className="w-full h-40 px-4 py-3 bg-slate-800/50 border border-purple-500/30 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            maxLength={6000}
          />
          <div className="text-xs text-slate-400 mt-1 text-right">
            {instructions.length} / 6000 characters
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-purple-200 mb-2">
            Framework
          </label>
          <select
            value={framework}
            onChange={(e) => onFrameworkChange(e.target.value as Framework)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="vanilla">Vanilla HTML/CSS/JS</option>
            <option value="react">React</option>
            <option value="tailwind">Tailwind CSS</option>
            <option value="backend">Backend (Node.js/Express)</option>
            <option value="fullstack">Full Stack</option>
          </select>
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating || !instructions.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/30"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Website
            </>
          )}
        </button>
      </div>
    </div>
  );
}
