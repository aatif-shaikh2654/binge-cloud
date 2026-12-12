"use client";

import { ForgotPasswordForm, LoginForm, SignupForm } from "@/features/auth";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import {
  openGlobalSearch,
  openMoodPicker,
} from "@/features/search/components/GlobalCommandPalette";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import ThemeToggle from "@/shared/components/layout/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  LoggedOutDropdownContent,
  UserDropdownContent,
} from "@/shared/components/ui/sidebar-ui";
import { usePWAInstall } from "@/shared/hooks/usePWAInstall";
import { cn } from "@/shared/lib/utils";
import { useAuth } from "@/shared/providers/AuthProvider";
import {
  Bookmark,
  CircleUser,
  Film,
  Home,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movie" },
  { label: "Series", href: "/tv" },
  { label: "Anime", href: "/anime" },
  { label: "Bollywood", href: "/bollywood" },
  { label: "New & Hot", href: "/trending" },
  { label: "My List", href: "/watch-later" },
];

const MOBILE_ITEMS = [
  { icon: Home, label: "Home", href: "/" },
  { icon: Search, label: "Search", href: "/search" },
  { icon: Film, label: "Movies", href: "/movie" },
  { icon: Sparkles, label: "Anime", href: "/anime" },
  { icon: Bookmark, label: "My List", href: "/watch-later" },
];

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const TopNav = () => {
  const pathname = usePathname();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  // Transparent over the page top, solid once the page scrolls
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [authMode, setAuthMode] = useState<"login" | "signup" | "forgot-password">("login");
  const { user, logout } = useAuth();
  const watchlistCount = useWatchlistStore((state) => state.watchlist.length);
  const historyCount = useHistoryStore((state) => state.history.length);

  const { isInstallable, isStandalone, isIOS, install } = usePWAInstall();
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);
  const [isDismissed, setIsDismissed] = useState(() => {
    if (typeof window === "undefined") return true; // default to avoid hydration mismatch
    return localStorage.getItem("pwa-install-dismissed") === "true";
  });

  const showInstallOption = isInstallable || (isIOS && !isStandalone);
  const showPopup = showInstallOption && !isDismissed;

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSPrompt(true);
    } else {
      await install();
    }
  };

  const handleDismissPopup = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("pwa-install-dismissed", "true");
    }
    setIsDismissed(true);
  };

  const openLogin = () => {
    setAuthMode("login");
    setIsAuthOpen(true);
  };

  const initial = (user?.username || user?.email || "?").charAt(0).toUpperCase();

  return (
    <>
      {/* Top bar */}
      <header
        className={cn(
          "sticky top-0 z-100 h-16 w-full transition-colors duration-300",
          isScrolled
            ? "bg-background/90 backdrop-blur-md"
            : "bg-linear-to-b from-background/80 to-transparent",
        )}
      >
        <div className="h-full px-4 sm:px-6 lg:px-8 xl:px-20 flex items-center gap-6 xl:gap-10">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Binge Cloud home">
            <span className="relative size-13 shrink-0">
              <Image
                src="/favicon/apple-touch-icon.png"
                alt=""
                fill
                sizes="50px"
                className="object-contain"
              />
            </span>
            <span className="hidden sm:inline font-black text-lg tracking-tight text-foreground whitespace-nowrap">
              BINGE<span className="text-primary">CLOUD</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative py-5 transition-colors whitespace-nowrap",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                  {item.href === "/watch-later" && watchlistCount > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white align-middle">
                      {watchlistCount > 99 ? "99+" : watchlistCount}
                    </span>
                  )}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openGlobalSearch}
              aria-label="Search"
              className="h-10 rounded-full bg-muted text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors flex items-center gap-2 px-3 md:pr-4 lg:pr-3 xl:pr-4 cursor-pointer"
            >
              <Search className="size-4" />
              <span className="hidden md:inline lg:hidden xl:inline text-sm font-medium">Search</span>
              <kbd className="hidden xl:inline text-[10px] font-bold px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={openMoodPicker}
              className="hidden md:flex h-10 rounded-full bg-muted text-foreground hover:bg-foreground/10 transition-colors items-center gap-2 px-4 lg:px-3 xl:px-4 text-sm font-semibold cursor-pointer"
              aria-label="Mood"
            >
              <Wand2 className="size-4 text-primary" />
              <span className="lg:hidden xl:inline">Mood</span>
            </button>
            <ThemeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Account"
                      className="size-10 rounded-lg bg-primary text-white font-black text-sm flex items-center justify-center cursor-pointer outline-none"
                    >
                      {initial}
                    </button>
                  }
                />
                <UserDropdownContent
                  email={user.email || user.username || ""}
                  onLogout={logout}
                  side="bottom"
                  align="end"
                  sideOffset={10}
                  watchlistCount={watchlistCount}
                  historyCount={historyCount}
                  showInstall={showInstallOption}
                  onInstallClick={handleInstall}
                />
              </DropdownMenu>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Sign in"
                      className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-bold flex items-center gap-2 cursor-pointer outline-none hover:bg-blue-700 transition-colors"
                    >
                      <CircleUser className="size-4" />
                      <span className="hidden sm:inline lg:hidden xl:inline">Sign in</span>
                    </button>
                  }
                />
                <LoggedOutDropdownContent
                  onLoginClick={openLogin}
                  side="bottom"
                  align="end"
                  sideOffset={10}
                  historyCount={historyCount}
                  watchlistCount={watchlistCount}
                  showInstall={showInstallOption}
                  onInstallClick={handleInstall}
                />
              </DropdownMenu>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Main"
        className="fixed bottom-0 left-0 w-full h-[68px] bg-background border-t border-border flex items-center justify-around lg:hidden z-100 px-2"
      >
        {MOBILE_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-3 py-2 transition-colors",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <item.icon className="size-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* iOS Install Prompt Modal */}
      {showIOSPrompt && (
        <div
          className="fixed inset-0 z-999 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300"
          onClick={() => setShowIOSPrompt(false)}
        >
          <div
            className="w-full max-w-sm bg-popover text-foreground border border-border rounded-2xl shadow-xl p-6 flex flex-col gap-5 text-center animate-in fade-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-border pb-3">
              <span className="font-extrabold text-xs uppercase tracking-wider text-primary">
                Install Binge Cloud
              </span>
              <button
                onClick={() => setShowIOSPrompt(false)}
                className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer text-xs font-bold"
              >
                Close
              </button>
            </div>
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-border shrink-0">
                <Image
                  src="/favicon/apple-touch-icon.png"
                  alt="Binge Cloud Logo"
                  width={64}
                  height={64}
                  className="object-contain"
                />
              </div>
              <p className="text-foreground/80 text-sm font-semibold leading-relaxed">
                Add Binge Cloud to your home screen for a full-screen experience.
              </p>
            </div>
            <div className="bg-muted rounded-xl p-4 flex flex-col gap-3 text-left">
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center size-5 rounded-full bg-primary text-white text-xs font-bold shrink-0 mt-0.5">1</span>
                <p className="text-xs text-foreground/80 font-medium">
                  Tap the share button <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-foreground/10 text-foreground font-bold">⎋</span> in Safari.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center size-5 rounded-full bg-primary text-white text-xs font-bold shrink-0 mt-0.5">2</span>
                <p className="text-xs text-foreground/80 font-medium">
                  Scroll down and tap <span className="text-foreground font-bold">&quot;Add to Home Screen&quot;</span>.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowIOSPrompt(false)}
              className="w-full bg-primary hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* PWA install promo (bottom-right so it never covers the top bar) */}
      {showPopup && (
        <div className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-99 sm:w-80 bg-popover text-foreground border border-border rounded-2xl shadow-xl p-5 flex flex-col gap-4 animate-in slide-in-from-bottom-6 fade-in duration-500">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0">
                <Image
                  src="/favicon/apple-touch-icon.png"
                  alt="Binge Cloud"
                  fill
                  sizes="48px"
                  className="object-contain rounded-xl"
                />
              </div>
              <div className="text-left">
                <h4 className="font-extrabold text-sm tracking-wide">Install Binge Cloud</h4>
                <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                  Get full-screen streaming
                </p>
              </div>
            </div>
            <button
              onClick={handleDismissPopup}
              className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-full hover:bg-muted cursor-pointer"
              aria-label="Dismiss install prompt"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDismissPopup}
              className="flex-1 bg-muted hover:bg-foreground/10 text-foreground text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
            >
              Later
            </button>
            <button
              onClick={handleInstall}
              className="flex-1 bg-primary hover:bg-blue-700 text-white text-xs font-black py-2.5 px-4 rounded-xl transition-colors cursor-pointer active:scale-95"
            >
              Install Now
            </button>
          </div>
        </div>
      )}

      {/* Auth modal */}
      {isAuthOpen && (
        <div
          className="fixed inset-0 z-999 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300"
          onClick={() => setIsAuthOpen(false)}
        >
          <div
            className="w-full max-w-md animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {authMode === "login" ? (
              <LoginForm
                onClose={() => setIsAuthOpen(false)}
                onSignUpClick={() => setAuthMode("signup")}
                onForgotPasswordClick={() => setAuthMode("forgot-password")}
              />
            ) : authMode === "signup" ? (
              <SignupForm
                onClose={() => setIsAuthOpen(false)}
                onLoginClick={() => setAuthMode("login")}
              />
            ) : (
              <ForgotPasswordForm
                onClose={() => setIsAuthOpen(false)}
                onLoginClick={() => setAuthMode("login")}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default TopNav;
