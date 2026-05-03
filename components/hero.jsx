"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Sparkles, ArrowRight, FileText, Zap, PenTool, BarChart3 } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="w-full pt-20 sm:pt-28 md:pt-32 lg:pt-40 pb-12 sm:pb-16 md:pb-20 lg:pb-28 relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-500 to-blue-300 rounded-full blur-3xl opacity-20 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-purple-500 to-pink-300 rounded-full blur-3xl opacity-20 animate-float" style={{ animationDelay: "0.5s" }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-pink-300 via-purple-300 to-blue-300 rounded-full blur-3xl opacity-10 animate-pulse"></div>
      </div>

      <div className="space-y-6 sm:space-y-8 md:space-y-10 text-center">
        {/* Badge */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-foreground">
              Powered by Advanced AI
            </span>
          </div>
        </div>

        {/* Main Heading */}
        <div className="space-y-6 mx-auto max-w-5xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
              Transform Your
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent animate-gradient">
              Career with AI
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground leading-relaxed font-medium">
            Master interviews, optimize your resume, and accelerate your career growth with our intelligent AI mentor designed for modern professionals.
          </p>
        </div>

        {/* CTA Button */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-2">
          <Link href="/dashboard" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto px-10 py-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-full">
              Start Your Journey
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>

        {/* Floating Feature Cards */}
        <div className="mt-16 md:mt-20 relative h-96 md:h-[500px] flex items-center justify-center">
          {/* Animated gradient orbs in background */}
          <div className="absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute top-10 left-1/4 w-72 h-72 bg-gradient-to-br from-blue-500/30 to-cyan-400/20 rounded-full blur-3xl animate-float opacity-60"></div>
            <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-gradient-to-tl from-purple-500/30 to-pink-400/20 rounded-full blur-3xl animate-float opacity-60" style={{ animationDelay: "1s" }}></div>
            <div className="absolute top-1/3 right-10 w-64 h-64 bg-gradient-to-br from-cyan-400/25 to-blue-400/15 rounded-full blur-3xl animate-pulse opacity-50"></div>
          </div>

          {/* Feature Cards Container */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8 w-full max-w-7xl px-0 sm:px-4 relative z-10">
            
            {/* Resume Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-cyan-500/10 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-md border border-blue-500/30 rounded-2xl p-8 md:p-10 transition-all duration-300 group-hover:border-blue-500/60 group-hover:shadow-xl group-hover:-translate-y-2 hover:shadow-blue-500/20 animate-float" style={{ animationDelay: "0s" }}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-blue-500/50 transition-all duration-300 group-hover:scale-110">
                    <FileText className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white">Resume Builder</h3>
                  <p className="text-sm md:text-base text-slate-300">Create ATS-optimized resumes that get noticed</p>
                </div>
              </div>
            </div>

            {/* Interview Card */}
            <div className="group relative md:translate-y-0 lg:translate-y-8">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-500/10 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-md border border-purple-500/30 rounded-2xl p-8 md:p-10 transition-all duration-300 group-hover:border-purple-500/60 group-hover:shadow-xl group-hover:-translate-y-2 hover:shadow-purple-500/20 animate-float" style={{ animationDelay: "0.5s" }}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-purple-500 to-pink-400 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-purple-500/50 transition-all duration-300 group-hover:scale-110">
                    <Zap className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white">Interview Prep</h3>
                  <p className="text-sm md:text-base text-slate-300">Master DSA, behavioral questions, and coding</p>
                </div>
              </div>
            </div>

            {/* Cover Letter Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/20 to-blue-500/10 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-8 md:p-10 transition-all duration-300 group-hover:border-cyan-500/60 group-hover:shadow-xl group-hover:-translate-y-2 hover:shadow-cyan-500/20 animate-float" style={{ animationDelay: "1s" }}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-cyan-500 to-teal-400 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-cyan-500/50 transition-all duration-300 group-hover:scale-110">
                    <PenTool className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white">Cover Letters</h3>
                  <p className="text-sm md:text-base text-slate-300">Generate compelling cover letters instantly</p>
                </div>
              </div>
            </div>

            {/* ATS Score Card */}
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-violet-500/10 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-8 md:p-10 transition-all duration-300 group-hover:border-indigo-500/60 group-hover:shadow-xl group-hover:-translate-y-2 hover:shadow-indigo-500/20 animate-float" style={{ animationDelay: "1.5s" }}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-indigo-500 to-violet-400 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-indigo-500/50 transition-all duration-300 group-hover:scale-110">
                    <BarChart3 className="w-8 h-8 md:w-10 md:h-10 text-white" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white">ATS Score</h3>
                  <p className="text-sm md:text-base text-slate-300">Analyze and improve your resume compatibility</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
