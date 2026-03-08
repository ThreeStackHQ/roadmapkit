"use client";

import React from "react";
import { LogOut, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export function DashboardHeader({ user }: { user: HeaderUser }) {
  const initials = user.name
    ? user.name.slice(0, 2).toUpperCase()
    : user.email
    ? user.email.slice(0, 2).toUpperCase()
    : "U";

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
      {/* Mobile logo (visible when sidebar is collapsed) */}
      <div className="lg:hidden font-bold text-white pl-10">
        Roadmap<span className="text-violet-400">Kit</span>
      </div>
      <div className="hidden lg:block" />

      {/* Right side */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500">
            <div className="h-7 w-7 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 text-xs font-bold">
              {initials}
            </div>
            <span className="hidden sm:block text-sm text-slate-300 max-w-[150px] truncate">
              {user.email ?? user.name ?? "User"}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <div className="px-2 py-1.5">
            <p className="text-xs font-medium text-white truncate">
              {user.name ?? "User"}
            </p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <a href="/dashboard/settings" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Account
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <a
              href="/api/auth/signout"
              className="flex items-center gap-2 text-red-400 focus:text-red-400 focus:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
