import React, { useState, useEffect } from "react";
import { FileText, Trash2, Download, RefreshCw, File } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FileDetail } from "@/src/types";
import { cn } from "@/src/lib/utils";

interface FileListProps {
  onFileSelect?: (filename: string) => void;
  refreshTrigger?: number;
}

export function FileList({ refreshTrigger = 0 }: FileListProps) {
  const [files, setFiles] = useState<FileDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = async () => {
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      setFiles(data);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [refreshTrigger]);

  const deleteFile = async (filename: string) => {
    if (!confirm(`Are you sure you want to delete ${filename}?`)) return;
    try {
      await fetch(`/api/files/${filename}`, { method: "DELETE" });
      fetchFiles();
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-zinc-500 font-mono text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        Scanning Storage...
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-2 mb-4">
        <h2 className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">
          VIRTUAL_DISK_01 / STORAGE
        </h2>
        <button 
          onClick={fetchFiles}
          className="p-1 hover:bg-zinc-800 rounded-md transition-colors text-zinc-500 hover:text-zinc-100"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-px bg-zinc-800/50 rounded-sm overflow-hidden">
        {files.length === 0 ? (
          <div className="bg-zinc-900 p-8 text-center text-zinc-600 font-mono text-[10px] uppercase">
            No files found in storage
          </div>
        ) : (
          files.map((file) => (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key={file.filename}
              className="group flex items-center justify-between p-3 bg-zinc-900/50 hover:bg-zinc-800/50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 bg-zinc-800 rounded text-zinc-400 group-hover:text-amber-400 transition-colors">
                  <File className="w-4 h-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-mono text-zinc-100 truncate">
                    {file.filename}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">
                    {(file.size / 1024).toFixed(1)} KB • {new Date(file.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => deleteFile(file.filename)}
                  className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return (
    <svg 
      className={cn("animate-spin", className)} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
