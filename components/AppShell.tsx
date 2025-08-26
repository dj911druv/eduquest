"use client";

import { useState, useCallback } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import CommandPalette from "./CommandPalette";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);
  const openCommand = useCallback(() => setCommandOpen(true), []);
  const closeCommand = useCallback(() => setCommandOpen(false), []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Mobile drawer sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Desktop layout */}
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 md:grid-cols-[260px_1fr]">
        {/* Persistent desktop sidebar */}
        <aside className="hidden md:block md:min-h-screen md:border-r md:border-slate-800/80">
          <Sidebar open={true} onClose={() => {}} />
        </aside>

        <div className="flex min-h-screen flex-col">
          <Topbar onToggleSidebar={toggleSidebar} onOpenCommand={openCommand} />

          <main className="flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      <CommandPalette open={commandOpen} onClose={closeCommand} />
    </div>
  );
}