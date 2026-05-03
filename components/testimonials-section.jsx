"use client";

import React from "react";
import Image from "next/image";
import { testimonial } from "@/data/testimonial";
import { Star, Quote } from "lucide-react";

export default function TestimonialsSection() {
  return (
    <section className="w-full py-12 sm:py-16 md:py-20 lg:py-32 xl:py-40 bg-gradient-to-b from-slate-100 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -z-10 animate-float"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-400/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: "1s" }}></div>

      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="space-y-4 sm:space-y-5 text-center mb-12 sm:mb-16 md:mb-20 lg:mb-28">
          <span className="px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-blue-500/20 to-pink-500/20 border border-blue-500/40 text-blue-700 dark:text-blue-300 uppercase tracking-wider inline-block">
            ⭐ Success Stories
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Transforming Careers
            </span>
            <br />
            <span className="text-slate-900 dark:text-white">Every Single Day</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            Join thousands of professionals who have unlocked their potential and achieved their dream careers
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {testimonial.map((item, index) => (
            <div
              key={index}
              className="group relative rounded-2xl overflow-hidden transition-all duration-500 hover:scale-105"
            >
              {/* Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border border-slate-200/50 dark:border-slate-700/50 group-hover:border-blue-500/50 transition-all duration-300"></div>
              
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300"></div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 shadow-lg shadow-slate-900/0 group-hover:shadow-blue-500/20 transition-all duration-300"></div>

              {/* Content */}
              <div className="relative p-4 sm:p-6 md:p-8">
                {/* Quote icon */}
                <Quote className="w-8 sm:w-10 h-8 sm:h-10 text-blue-500/30 dark:text-blue-400/30 group-hover:text-blue-500/60 dark:group-hover:text-blue-400/60 transition-colors mb-3 sm:mb-4" />

                {/* Rating */}
                <div className="flex gap-1 mb-3 sm:mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 sm:w-5 h-4 sm:h-5 fill-yellow-400 text-yellow-400 group-hover:scale-110 transition-transform"
                    />
                  ))}
                </div>

                {/* Quote Text */}
                <p className="text-sm sm:text-base mb-4 sm:mb-8 leading-relaxed text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors font-medium">
                  "{item.quote}"
                </p>

                {/* Author Info */}
                <div className="flex items-center gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-slate-200/50 dark:border-slate-700/50 group-hover:border-blue-500/20 transition-colors">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-pink-600/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <Image
                      src={item.image}
                      alt={item.author}
                      width={48}
                      height={48}
                      className="relative rounded-full border-2 border-slate-200 dark:border-slate-700 group-hover:border-blue-500/30 transition-colors w-10 h-10 sm:w-12 sm:h-12"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm sm:text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-slate-900 dark:text-white truncate">
                      {item.author}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate">
                      {item.role} <span className="font-semibold">@{item.company}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
