"use client";

import Link from "next/link";
import { Mail, Linkedin, Twitter, Github, Heart } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Product: [
      { label: "Resume Builder", href: "/resume" },
      { label: "Cover Letter", href: "/ai-cover-letter" },
      { label: "Interview Prep", href: "/interview" },
      { label: "ATS Score", href: "/ats-score" },
    ],
  };

  const teamMembers = [
    {
      name: "Nitish Kumar Patel",
      github: "https://github.com/anavarin68",
      linkedin: "https://www.linkedin.com/in/nitish-kumar-patel-0738641b4/",
      email: "kumarpateln7@gmail.com",
    },
    {
      name: "Khushi Gupta",
      github: "https://github.com/Khushi-0202",
      linkedin: "https://www.linkedin.com/in/khushi-gupta-85a373293/",
      email: "khushigupta192602@gmail.com",
    },
    {
      name: "Rajiv Ranjan Malviya",
      github: "https://github.com/rajiv8577",
      linkedin: "https://www.linkedin.com/in/rajivmalviya/",
      email: "rkmalviya8577@gmail.com",
    },
  ];

  return (
    <footer className="border-t border-border/60 bg-background">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-8 sm:py-10 md:py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 md:gap-8 md:grid-cols-3">
          {/* Brand Section */}
          <div>
            <div className="space-y-3">
              <h3 className="text-lg font-bold">AIM</h3>
              <p className="text-sm text-muted-foreground">
                Your AI-powered career coach for professional success.
              </p>
              <div className="pt-2">
                <p className="text-xs text-muted-foreground">
                  © {currentYear} AI Career Coach. All rights reserved.
                </p>
              </div>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="mb-4 font-semibold">Product</h4>
            <ul className="space-y-2">
              {footerLinks.Product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Team */}
          <div>
            <h4 className="mb-3 sm:mb-4 font-semibold text-sm sm:text-base">Our Team</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              {teamMembers.map((member) => (
                <div
                  key={member.name}
                  className="flex flex-col items-center text-center space-y-1.5 sm:space-y-2 p-2 sm:p-3 rounded-lg border border-border/40 bg-muted/20 transition-all hover:border-primary/50 hover:bg-muted/40"
                >
                  <p className="text-xs font-medium text-foreground leading-tight line-clamp-2">
                    {member.name}
                  </p>
                  <div className="flex gap-1">
                    <Link
                      href={`mailto:${member.email}`}
                      className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded bg-background border border-border/60 text-muted-foreground transition-all hover:border-red-500 hover:bg-red-500/10 hover:text-red-500"
                      title="Email"
                    >
                      <Mail className="h-3 w-3" />
                    </Link>
                    <Link
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-6 w-6 items-center justify-center rounded bg-background border border-border/60 text-muted-foreground transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                      title="GitHub"
                    >
                      <Github className="h-3 w-3" />
                    </Link>
                    <Link
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-6 w-6 items-center justify-center rounded bg-background border border-border/60 text-muted-foreground transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                      title="LinkedIn"
                    >
                      <Linkedin className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/60 bg-muted/20 px-4 py-4 sm:py-5 md:py-6">
        <div className="container mx-auto">
          <div className="flex flex-col items-center justify-between gap-3 sm:gap-4 text-center md:flex-row md:text-left">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Made with{" "}
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3 sm:h-4 w-3 sm:w-4 fill-red-500 text-red-500" />
              </span>
              by Team AIM
            </p>
            <p className="text-xs text-muted-foreground">
              Empowering careers through AI-driven insights and tools
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
