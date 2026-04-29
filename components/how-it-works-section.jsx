"use client";

import React from "react";
import { howItWorks } from "@/data/howItWorks";

export default function HowItWorksSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold md:text-4xl lg:text-5xl">
            How It Works
          </h2>
          <p className="text-muted-foreground md:text-lg max-w-2xl mx-auto">
            Get started in four simple steps
          </p>
        </div>
        <div className="grid md:grid-cols-4 gap-8">
          {howItWorks.map((step, index) => (
            <div key={index} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 relative z-10">
                  {step.icon}
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
              {index < howItWorks.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[calc(100%-3rem)] h-0.5 bg-gradient-to-r from-primary/50 to-transparent"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
