"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export function PageLoadingIndicator() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Show loading indicator
    const handleStart = () => {
      setIsLoading(true);
    };

    // Hide loading indicator after navigation completes
    const handleStop = () => {
      // Use setTimeout to ensure smooth transition
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    };

    // Track pathname and searchParams changes (this fires after navigation)
    handleStop();

    // Add listeners for window events
    window.addEventListener("beforeunload", handleStart);
    
    return () => {
      window.removeEventListener("beforeunload", handleStart);
    };
  }, [pathname, searchParams]);

  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-1 overflow-hidden">
      <div className="h-full bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500 shadow-lg" 
           style={{
             animation: "slideInRight 0.3s ease-out, loadingPulse 2s ease-in-out infinite",
             width: "100%",
           }}>
        <style>{`
          @keyframes slideInRight {
            from {
              transform: translateX(-100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
          @keyframes loadingPulse {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.7;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
