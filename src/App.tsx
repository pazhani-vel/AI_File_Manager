/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Assistant } from "./components/Assistant";
import { FileList } from "./components/FileList";
import { HardDrive, MessageSquare, ShieldCheck, Activity } from "lucide-react";

export default function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleActionComplete = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Navigation */}
      <nav className="h-14 border-b border-zinc-900 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center border border-zinc-800">
              <HardDrive className="w-4 h-4 text-zinc-100" />
            </div>
            <h1 className="text-sm font-mono font-bold tracking-tighter uppercase whitespace-nowrap">
              File-O-Matic <span className="text-zinc-600 font-normal">/ assistant</span>
            </h1>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Secure_Session_Active</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Network_Latency: 14ms</span>
          </div>
        </div>
      </nav>

      {/* Main Grid Layout */}
      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-12 gap-8 h-[calc(100vh-56px)]">
        
        {/* Left Panel: File Explorer */}
        <aside className="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col gap-6 overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <FileList refreshTrigger={refreshTrigger} />
          </div>
          
          {/* Quick Stats / Info Widget */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-lg p-5">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600 mb-4 flex items-center justify-between">
              System_Usage
              <span className="text-green-500">72%</span>
            </h3>
            <div className="space-y-4">
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full w-[72%] bg-gradient-to-r from-zinc-700 to-zinc-500" />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 uppercase">
                <span>Disk Capacity</span>
                <span>unlimited</span>
              </div>
              <div className="pt-2 border-t border-zinc-800">
                 <p className="text-[10px] lowercase text-zinc-500 leading-relaxed italic">
                   Note: all files are stored locally in the application container context.
                 </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel: Assistant Chat */}
        <section className="col-span-12 lg:col-span-8 xl:col-span-9 flex flex-col h-full overflow-hidden">
          <Assistant onActionComplete={handleActionComplete} />
        </section>

      </main>

      {/* Footer Branding */}
      <footer className="fixed bottom-4 left-6 hidden lg:block opacity-20 hover:opacity-100 transition-opacity pointer-events-none">
        <p className="text-[9px] font-mono uppercase tracking-[0.5em] text-zinc-500">
          Powered by Gemini 3 Flash / Antigravity OS
        </p>
      </footer>
    </div>
  );
}

