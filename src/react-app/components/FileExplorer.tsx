import { FileCode, Folder, FolderOpen } from "lucide-react";
import { useState } from "react";

interface FileExplorerProps {
  files: Record<string, string>;
  selectedFile: string | null;
  onSelectFile: (file: string) => void;
}

export default function FileExplorer({
  files,
  selectedFile,
  onSelectFile,
}: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const fileTree = buildFileTree(files);

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const renderTree = (node: FileNode, depth = 0): JSX.Element => {
    if (node.type === "file") {
      return (
        <button
          key={node.path}
          onClick={() => onSelectFile(node.path)}
          className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm rounded-lg transition-all ${
            selectedFile === node.path
              ? "bg-purple-600/30 text-purple-200 border border-purple-500/50"
              : "text-slate-300 hover:bg-slate-800/50"
          }`}
          style={{ paddingLeft: `${depth * 1.5 + 0.75}rem` }}
        >
          <FileCode className="w-4 h-4 flex-shrink-0" />
          <span className="truncate">{node.name}</span>
        </button>
      );
    }

    const isExpanded = expandedFolders.has(node.path);

    return (
      <div key={node.path}>
        <button
          onClick={() => toggleFolder(node.path)}
          className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800/50 rounded-lg transition-all"
          style={{ paddingLeft: `${depth * 1.5 + 0.75}rem` }}
        >
          {isExpanded ? (
            <FolderOpen className="w-4 h-4 flex-shrink-0 text-purple-400" />
          ) : (
            <Folder className="w-4 h-4 flex-shrink-0 text-purple-400" />
          )}
          <span className="truncate font-medium">{node.name}</span>
        </button>
        {isExpanded &&
          node.children.map((child) => renderTree(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 shadow-2xl shadow-purple-500/10">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Folder className="w-5 h-5 text-purple-400" />
        Files
      </h2>

      {Object.keys(files).length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <FileCode className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No files generated yet</p>
        </div>
      ) : (
        <div className="space-y-1">
          {fileTree.children.map((node) => renderTree(node))}
        </div>
      )}
    </div>
  );
}

interface FileNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children: FileNode[];
}

function buildFileTree(files: Record<string, string>): FileNode {
  const root: FileNode = {
    name: "root",
    path: "",
    type: "folder",
    children: [],
  };

  Object.keys(files).forEach((filePath) => {
    const parts = filePath.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const path = parts.slice(0, index + 1).join("/");

      let child = current.children.find((c) => c.name === part);

      if (!child) {
        child = {
          name: part,
          path,
          type: isFile ? "file" : "folder",
          children: [],
        };
        current.children.push(child);
      }

      current = child;
    });
  });

  return root;
}
