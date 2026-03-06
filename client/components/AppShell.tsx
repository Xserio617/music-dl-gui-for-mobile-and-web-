import { ReactNode } from "react";
import BottomNav from "./BottomNav";
import { useLocation } from "react-router-dom";

interface AppShellProps {
  children: ReactNode;
  gradient?: "music" | "search" | "dark";
}

export default function AppShell({ children, gradient = "music" }: AppShellProps) {
  const location = useLocation();
  const isPlayer = location.pathname === "/player";

  const gradientClass =
    gradient === "search"
      ? "search-gradient"
      : gradient === "dark"
      ? "bg-black"
      : "music-gradient";

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      {/* Phone container */}
      <div className="relative w-full max-w-[390px] min-h-screen sm:min-h-0 sm:h-[844px] sm:rounded-[44px] sm:overflow-hidden sm:shadow-2xl flex flex-col">
        {/* Background gradient */}
        <div className={`absolute inset-0 ${gradientClass}`} />

        {/* Main content */}
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
          {children}
        </div>

        {/* Bottom nav (hidden on player page) */}
        {!isPlayer && (
          <div className="relative z-10 flex-shrink-0">
            <BottomNav />
          </div>
        )}
      </div>
    </div>
  );
}
