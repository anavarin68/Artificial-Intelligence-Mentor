"use client";

import React from "react";
import { features } from "@/data/features";

export default function FeaturesSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold md:text-4xl lg:text-5xl">
            Powerful Features for Your Career
          </h2>
          <p className="text-muted-foreground md:text-lg max-w-2xl mx-auto">
            Everything you need to advance your professional journey
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-lg border bg-card hover:border-primary/50 transition-colors"
            >
              {feature.icon}
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
