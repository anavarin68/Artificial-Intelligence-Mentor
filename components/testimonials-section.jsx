"use client";

import React from "react";
import Image from "next/image";
import { testimonial } from "@/data/testimonial";
import { Star } from "lucide-react";

export default function TestimonialsSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold md:text-4xl lg:text-5xl">
            Success Stories
          </h2>
          <p className="text-muted-foreground md:text-lg max-w-2xl mx-auto">
            Join thousands who have transformed their careers with AIM
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonial.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-lg border bg-card hover:border-primary/50 transition-colors"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <p className="text-sm mb-4 leading-relaxed">{item.quote}</p>
              <div className="flex items-center gap-3 pt-4 border-t">
                <Image
                  src={item.image}
                  alt={item.author}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <div>
                  <p className="font-semibold text-sm">{item.author}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.role} at {item.company}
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
