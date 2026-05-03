"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const progressRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const handleStart = () => {
      if (progressRef.current) {
        progressRef.current.style.width = "30%";
        progressRef.current.style.opacity = "1";
      }
    };

    const handleStop = () => {
      if (progressRef.current) {
        progressRef.current.style.width = "100%";
        // Fade out after completion
        setTimeout(() => {
          if (progressRef.current) {
            progressRef.current.style.opacity = "0";
          }
        }, 500);
        // Reset after fade
        timeoutRef.current = setTimeout(() => {
          if (progressRef.current) {
            progressRef.current.style.width = "0%";
          }
        }, 1000);
      }
    };

    // Show progress when route changes
    handleStart();
    handleStop();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pathName, searchParams]);

  return (
    <div
      ref={progressRef}
      className="fixed top-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-600 z-[9999] transition-all duration-500 ease-out"
      style={{
        width: "0%",
        opacity: 0,
        boxShadow: "0 0 10px rgba(59, 130, 246, 0.5)",
      }}
    />
  );
}
