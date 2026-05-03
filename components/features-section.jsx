"use client";

import React from "react";
import { features } from "@/data/features";

export default function FeaturesSection() {
  return (
    <section className="w-full py-12 sm:py-16 md:py-20 lg:py-32 xl:py-40 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -z-10 animate-float"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: "1s" }}></div>

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="space-y-4 sm:space-y-5 text-center mb-12 sm:mb-16 md:mb-20 lg:mb-28">
          <div className="inline-block">
            <span className="px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/40 text-blue-700 dark:text-blue-300 uppercase tracking-wider">
              ✨ Powerful Features
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Everything to Win
            </span>
            <br />
            <span className="text-slate-900 dark:text-white">Your Dream Career</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            Harness AI-powered tools to ace interviews, build stunning resumes, and climb the career ladder faster than ever before.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-105"
            >
              {/* Background with gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border border-slate-200/50 dark:border-slate-700/50 group-hover:border-blue-500/50 transition-all duration-300"></div>
              
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 rounded-2xl shadow-lg shadow-slate-900/0 group-hover:shadow-blue-500/20 transition-all duration-300"></div>
              
              {/* Content */}
              <div className="relative p-4 sm:p-6 md:p-8 h-full flex flex-col">
                {/* Icon container */}
                <div className="mb-3 sm:mb-4 md:mb-5 p-3 sm:p-4 w-fit rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 group-hover:from-blue-200 group-hover:to-purple-200 dark:group-hover:from-blue-800/60 dark:group-hover:to-purple-800/60 transition-all duration-300">
                  <div className="text-2xl sm:text-3xl">
                    {feature.icon}
                  </div>
                </div>

                {/* Content */}
                <h3 className="font-bold text-base sm:text-lg md:text-xl mb-2 sm:mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors leading-relaxed flex-grow">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
