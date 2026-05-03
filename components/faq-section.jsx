"use client";

import React, { useState } from "react";
import { faqs } from "@/data/faqs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQSection() {
  return (
    <section className="w-full py-12 sm:py-16 md:py-20 lg:py-32 xl:py-40 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 relative overflow-hidden\">
      {/* Decorative elements */}
      <div className="absolute top-20 left-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl -z-10 animate-float\"></div>
      <div className="absolute bottom-20 right-0 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl -z-10 animate-float\" style={{ animationDelay: \"1s\" }}></div>

      <div className=\"container mx-auto px-4 max-w-4xl\">
        <div className=\"space-y-4 sm:space-y-5 md:space-y-6 text-center mb-12 sm:mb-14 md:mb-16 lg:mb-20\">
          <span className=\"px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/40 text-blue-700 dark:text-blue-300 uppercase tracking-wider inline-block\">
            ❔ Questions & Answers
          </span>
          <h2 className=\"text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-tight\">
            <span className=\"text-slate-900 dark:text-white\">
              Frequently Asked
            </span>
            <br />
            <span className=\"bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent\">
              Questions
            </span>
          </h2>
          <p className=\"text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium\">
            Everything you need to know about AIM and how it can transform your career
          </p>
        </div>
        <Accordion type=\"single\" collapsible className=\"w-full space-y-3 sm:space-y-4\">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              className=\"group border border-slate-200 dark:border-slate-700 rounded-lg sm:rounded-xl overflow-hidden bg-white dark:bg-slate-800/50 hover:border-blue-500/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300\"
            >
              <AccordionTrigger className=\"px-4 sm:px-6 py-3 sm:py-4 md:py-5 text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-bold text-base sm:text-lg text-slate-900 dark:text-white\">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className=\"px-4 sm:px-6 pb-3 sm:pb-4 md:pb-5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400\">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
