import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  X,
  Info,
} from "lucide-react";
import { useUser, UserButton } from "@clerk/react";

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useUser();

  const navItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "My Purchases",
      path: "/purchases",
      icon: ShoppingBag,
    },
    {
      name: "Urgent Items",
      path: "/urgent",
      icon: AlertTriangle,
    },
    {
      name: "AI Knowledge Assistant",
      path: "/knowledge-assistant",
      icon: Sparkles,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-black border-r border-[#E2E8F0] dark:border-neutral-800 flex flex-col transition-all duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#E2E8F0] dark:border-neutral-800">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-[#0F172A] dark:text-slate-100 block leading-none">
                WarrenTrack
              </span>
              <span className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium tracking-wide uppercase">
                Purchase Guardian
              </span>
            </div>
          </NavLink>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <div className="p-4 flex-1 overflow-y-auto">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 px-3 mb-2">
            Overview
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 font-semibold"
                        : "text-[#0F172A] dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 hover:text-[#2563EB] dark:hover:text-blue-400"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Informational / User Footer Section */}
        <div className="p-4 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/50">
          {user ? (
            <div className="flex items-center gap-2.5 bg-white dark:bg-slate-800/80 p-2.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 rounded-lg",
                  },
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                  {user.fullName || user.username || "Account"}
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                  {user.primaryEmailAddress?.emailAddress || ""}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800/80 p-3 rounded-lg border border-[#E2E8F0] dark:border-slate-700">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1">
                <Info className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>Smart Tracking</span>
              </div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                WarrenTrack automatically safeguards return windows and warranty deadlines with deterministic calculations.
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
