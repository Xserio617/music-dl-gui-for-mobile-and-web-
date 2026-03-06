import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { LibraryProvider, useLibrary } from "./context/LibraryContext";
import { MusicProvider } from "./context/MusicContext";

import Index from "./pages/Index";
import Search from "./pages/Search";
import Library from "./pages/Library";
import Player from "./pages/Player";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function StartupSplash() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="w-full max-w-[390px] min-h-screen sm:min-h-0 sm:h-[844px] sm:rounded-[44px] sm:overflow-hidden sm:shadow-2xl relative">
        <div className="absolute inset-0 music-gradient" />
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0.25 }}
          animate={{ opacity: 0.45 }}
          transition={{ duration: 2.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(70% 40% at 50% 18%, rgba(255,255,255,0.20), rgba(255,255,255,0) 70%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 85% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.35) 100%)",
          }}
        />
        <div className="relative z-10 h-full px-6 py-10 flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8"
          >
            <div className="h-8 w-44 rounded-lg bg-white/15" />
          </motion.div>

          <div className="flex flex-col gap-5">
            <motion.div
              className="h-20 rounded-2xl bg-white/10"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.div
              className="h-20 rounded-2xl bg-white/10"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.div
              className="h-20 rounded-2xl bg-white/10"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <motion.div
            className="mt-auto h-1.5 rounded-full bg-white/20 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div
              className="h-full bg-white/65"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.35, ease: [0.33, 1, 0.68, 1] }}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function AppBootstrap() {
  const { bootstrapped, loading } = useLibrary();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (!bootstrapped || loading) return;
    const timer = setTimeout(() => setShowSplash(false), 250);
    return () => clearTimeout(timer);
  }, [bootstrapped, loading]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {showSplash ? (
        <motion.div
          key="startup-splash"
          initial={{ opacity: 0, filter: "blur(10px)", scale: 1.02 }}
          animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
          exit={{ opacity: 0, filter: "blur(10px)", scale: 0.99 }}
          transition={{ duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
        >
          <StartupSplash />
        </motion.div>
      ) : (
        <motion.div
          key="app-shell"
          initial={{ opacity: 0, y: 16, filter: "blur(10px)", scale: 1.01 }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          className="min-h-screen"
        >
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
      >
        <Routes location={location}>
          <Route path="/" element={<Index />} />
          <Route path="/search" element={<Search />} />
          <Route path="/library" element={<Library />} />
          <Route path="/player" element={<Player />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LibraryProvider>
        <MusicProvider>
          <Toaster />
          <Sonner />
          <AppBootstrap />
        </MusicProvider>
      </LibraryProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
