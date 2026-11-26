import React from "react";
import { Menu, Plus } from "lucide-react";
import { UserButton, Show, SignInButton } from "@clerk/react";
import Button from "../common/Button";
import AnimatedThemeToggler from "../common/AnimatedThemeToggler";

export default function Header({
  title,
  subtitle,
  onOpenSidebar,
  onAddPurchase,
  actions,
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-black/95 backdrop-blur-sm border-b border-[#E2E8F0] dark:border-neutral-800 px-4 sm:px-8 py-3.5 transition-colors duration-200">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile menu button + Title/Subtitle */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-lg text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-slate-100 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 truncate hidden sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {actions}
          <AnimatedThemeToggler />
          {onAddPurchase && (
            <Button
              onClick={onAddPurchase}
              variant="primary"
              size="sm"
              icon={Plus}
            >
              Add Purchases
            </Button>
          )}
          <Show when="signed-in">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 rounded-lg",
                },
              }}
            />
          </Show>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#2563EB] text-white hover:bg-blue-700 transition-colors">
                Sign In
              </button>
            </SignInButton>
          </Show>
        </div>
      </div>
    </header>
  );
}
