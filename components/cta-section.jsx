"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-r from-primary/10 to-primary/5 border-t">
      <div className="container mx-auto px-4 text-center">
        <div className="space-y-6 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold md:text-4xl lg:text-5xl">
            Ready to Transform Your Career?
          </h2>
          <p className="text-muted-foreground md:text-lg">
            Start your AI-powered career coaching journey today and unlock your
            full professional potential.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg" className="px-8">
                Get Started Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="https://www.youtube.com/roadsidecoder">
              <Button size="lg" variant="outline" className="px-8">
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
