import { useState } from "react";
import { Copy, Check, FileCode, Eye, Code2 } from "lucide-react";

interface CodePreviewProps {
  files: Record<string, string>;
  selectedFile: string | null;
}

export default function CodePreview({ files, selectedFile }: CodePreviewProps) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"code" | "preview">("code");

  const handleCopy = async () => {
    if (!selectedFile || !files[selectedFile]) return;
    try {
      await navigator.clipboard.writeText(files[selectedFile]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  if (!selectedFile || !files[selectedFile]) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10 h-full min-h-[500px] flex items-center justify-center">
        <div className="text-center text-slate-400">
          <FileCode className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Select a file to preview</p>
        </div>
      </div>
    );
  }

  const hasHtml = Object.keys(files).some(f => f.endsWith('.html'));
  
  const getPreviewHtml = () => {
    let html = files['index.html'] || '';
    if (!html) return '';
    
    // Remove external links and scripts
    html = html.replace(/<link[^>]*href=["'][^"']*\.css["'][^>]*>/gi, '');
    html = html.replace(/<script[^>]*src=["'][^"']*["'][^>]*><\/script>/gi, '');
    
    // Get CSS content
    const cssFiles = Object.entries(files).filter(([name]) => name.endsWith('.css'));
    const cssContent = cssFiles.map(([, content]) => content).join('\n');
    
    // Get JS content
    const jsFiles = Object.entries(files).filter(([name]) => name.endsWith('.js'));
    const jsContent = jsFiles.map(([, content]) => content).join('\n');
    
    // Inject CSS
    if (cssContent) {
      const styleTag = `<style>${cssContent}</style>`;
      if (html.includes('</head>')) {
        html = html.replace('</head>', `${styleTag}</head>`);
      } else {
        html = `<head>${styleTag}</head>${html}`;
      }
    }
    
    // Inject JS
    if (jsContent) {
      const scriptTag = `<script>${jsContent}</script>`;
      if (html.includes('</body>')) {
        html = html.replace('</body>', `${scriptTag}</body>`);
      } else {
        html += scriptTag;
      }
    }
    
    return html;
  };
  
  const previewHtml = getPreviewHtml();

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 shadow-2xl shadow-purple-500/10 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-purple-500/20 bg-slate-800/30">
        <div className="flex items-center gap-4">
          <h3 className="text-white font-medium text-sm truncate">{selectedFile}</h3>
          {hasHtml && (
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("code")}
                className={`flex items-center gap-1 px-3 py-1 rounded text-xs transition-all ${viewMode === "code" ? "bg-purple-600 text-white" : "bg-slate-800/50 text-slate-400 hover:text-white"}`}
              >
                <Code2 className="w-3 h-3" />
                Code
              </button>
              <button
                onClick={() => setViewMode("preview")}
                className={`flex items-center gap-1 px-3 py-1 rounded text-xs transition-all ${viewMode === "preview" ? "bg-purple-600 text-white" : "bg-slate-800/50 text-slate-400 hover:text-white"}`}
              >
                <Eye className="w-3 h-3" />
                Preview
              </button>
            </div>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-white text-sm border border-purple-500/30 transition-all"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-400" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy
            </>
          )}
        </button>
      </div>

      {viewMode === "preview" && previewHtml ? (
        <div className="bg-white">
          <iframe
            key={previewHtml}
            srcDoc={previewHtml}
            className="w-full h-[calc(100vh-300px)] border-0"
            sandbox="allow-scripts"
            title="Preview"
          />
        </div>
      ) : (
        <div className="overflow-auto max-h-[calc(100vh-300px)]">
          <pre className="p-6 text-sm leading-relaxed text-slate-300 font-mono">
            <code>{files[selectedFile]}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
