import React from "react";
import { Button } from "./ui/button";
import {
  PenBox,
  LayoutDashboard,
  FileText,
  GraduationCap,
  ChevronDown,
  StarsIcon,
  Activity,
} from "lucide-react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

export default async function Header() {
  return (
    <header className="fixed top-0 w-full border-b border-slate-200/50 dark:border-slate-700/50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl z-50 supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-950/60 shadow-sm">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <Image
            src={"/logo.svg"}
            alt="AIM Logo"
            width={200}
            height={60}
            className="h-12 py-1 w-auto object-contain"
          />
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 md:space-x-4">
          <SignedIn>
            <Link href="/dashboard">
              <Button
                variant="ghost"
                className="hidden md:inline-flex items-center gap-2 font-semibold hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </Button>
              <Button variant="ghost" className="md:hidden w-10 h-10 p-0 hover:bg-blue-50 dark:hover:bg-blue-950/20">
                <LayoutDashboard className="h-5 w-5" />
              </Button>
            </Link>

            {/* Growth Tools Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-full px-6 transition-all duration-300">
                  <StarsIcon className="h-4 w-4" />
                  <span className="hidden md:block">Tools</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl">
                <DropdownMenuItem asChild>
                  <Link href="/resume" className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-semibold text-sm">Resume Builder</p>
                      <p className="text-xs text-muted-foreground">Create stunning resumes</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/ai-cover-letter"
                    className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-purple-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <PenBox className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="font-semibold text-sm">Cover Letter</p>
                      <p className="text-xs text-muted-foreground">AI-powered cover letters</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/interview" className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-pink-50 dark:hover:bg-slate-800 transition-colors">
                    <GraduationCap className="h-5 w-5 text-pink-600" />
                    <div>
                      <p className="font-semibold text-sm">Interview Prep</p>
                      <p className="text-xs text-muted-foreground">Master your interviews</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/ats-score" className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-cyan-50 dark:hover:bg-slate-800 transition-colors">
                    <Activity className="h-5 w-5 text-cyan-600" />
                    <div>
                      <p className="font-semibold text-sm">ATS Score</p>
                      <p className="text-xs text-muted-foreground">Optimize your resume</p>
                    </div>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SignedIn>

          <SignedOut>
            <SignInButton>
              <Button variant="outline" className="rounded-full font-semibold border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800">
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-xl rounded-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
              afterSignOutUrl="/"
            />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
}
