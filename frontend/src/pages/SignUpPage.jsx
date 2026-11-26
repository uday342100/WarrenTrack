import React from "react";
import { SignUp } from "@clerk/react";
import { ShieldCheck } from "lucide-react";
import AnimatedThemeToggler from "../components/common/AnimatedThemeToggler";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#F8FAFC] dark:bg-black px-4 py-12 transition-colors duration-200 relative">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <AnimatedThemeToggler />
      </div>
      <div className="mb-6 flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center text-white shadow-md">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="text-left">
          <span className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-100 block leading-none">
            WarrenTrack
          </span>
          <span className="text-[11px] text-[#64748B] dark:text-slate-400 font-medium tracking-wide uppercase">
            Purchase Guardian
          </span>
        </div>
      </div>
      <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" />
    </div>
  );
}
