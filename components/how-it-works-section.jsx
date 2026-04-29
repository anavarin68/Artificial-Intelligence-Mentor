"use client";

import React from "react";
import { howItWorks } from "@/data/howItWorks";

export default function HowItWorksSection() {
  return (
    <section className="w-full py-20 md:py-32 lg:py-40 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-20 right-0 w-96 h-96 bg-purple-300/10 rounded-full blur-3xl -z-10 animate-float"></div>
      <div className="absolute bottom-20 left-0 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: "1s" }}></div>

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="space-y-5 text-center mb-20 md:mb-28">
          <span className="px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/40 text-purple-700 dark:text-purple-300 uppercase tracking-wider inline-block">
            💯 Simple Process
          </span>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-tight">
            <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Four Steps to Success
            </span>
          </h2>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            Our proven methodology transforms your career journey into a structured, achievable path to success
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-4 gap-6 md:gap-8 relative">
          {/* Connection Line */}
          <div className="hidden md:block absolute top-24 left-[5%] right-[5%] h-1 bg-gradient-to-r from-purple-600/50 via-blue-600/50 to-cyan-600/50 rounded-full"></div>

          {howItWorks.map((step, index) => (
            <div key={index} className="relative group">
              <div className="flex flex-col items-center text-center">
                {/* Step Circle */}
                <div className="relative mb-8 z-10">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600/30 to-blue-600/30 rounded-full blur-lg group-hover:blur-2xl transition-all duration-300 scale-125 group-hover:scale-150"></div>
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-white to-slate-100 dark:from-slate-800 dark:to-slate-900 border-3 border-purple-600/40 group-hover:border-purple-600/80 flex items-center justify-center transition-all duration-300 shadow-xl group-hover:shadow-2xl group-hover:shadow-purple-500/30">
                    <div className="text-4xl">{step.icon}</div>
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg animate-pulse">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3 group-hover:scale-105 transition-transform duration-300">
                  <h3 className="font-bold text-xl text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
