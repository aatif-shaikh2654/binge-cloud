import { cn } from "@/shared/lib/utils";
import { Bookmark, Clock, Download, LogIn, LogOut, type LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "./dropdown-menu";

type MenuSide = "bottom" | "top" | "left" | "right";
type MenuAlign = "start" | "center" | "end";

const contentClass = "w-72 p-2 z-110 rounded-2xl shadow-2xl";
const itemClass = "h-11 gap-3 px-2";

function CountBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-bold text-muted-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
  count,
  className,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  count?: number;
  className?: string;
}) {
  return (
    <DropdownMenuItem render={<Link href={href} />} className={cn(itemClass, className)}>
      <span className="flex size-7 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-3.5 text-muted-foreground" />
      </span>
      <span className="flex-1">{label}</span>
      <CountBadge count={count} />
    </DropdownMenuItem>
  );
}

function InstallItem({ onClick }: { onClick: () => void }) {
  return (
    <DropdownMenuItem onClick={onClick} className={itemClass}>
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15">
        <Download className="size-3.5 text-primary" />
      </span>
      <span>Install app</span>
    </DropdownMenuItem>
  );
}

// --- UserDropdownContent component ---
interface UserDropdownContentProps {
  email: string;
  onLogout: () => void;
  side?: MenuSide;
  align?: MenuAlign;
  sideOffset?: number;
  watchlistCount?: number;
  historyCount?: number;
  onInstallClick?: () => void;
  showInstall?: boolean;
}

export function UserDropdownContent({
  email,
  onLogout,
  side,
  align,
  sideOffset,
  watchlistCount,
  historyCount,
  onInstallClick,
  showInstall,
}: UserDropdownContentProps) {
  const initial = (email || "?").charAt(0).toUpperCase();

  return (
    <DropdownMenuContent side={side} align={align} sideOffset={sideOffset} className={contentClass}>
      <div className="flex items-center gap-3 px-2.5 py-2.5 select-none">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-black text-white">
          {initial}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold text-muted-foreground">Signed in as</span>
          <span className="truncate text-sm font-semibold text-foreground">{email}</span>
        </div>
      </div>
      <DropdownMenuSeparator />
      <MenuLink
        href="/watch-later"
        icon={Bookmark}
        label="My List"
        count={watchlistCount}
        className="lg:hidden"
      />
      <MenuLink href="/history" icon={Clock} label="Watch history" count={historyCount} />
      {showInstall && onInstallClick && <InstallItem onClick={onInstallClick} />}
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onLogout} variant="destructive" className={itemClass}>
        <LogOut className="size-4" />
        <span>Log out</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  );
}

// --- LoggedOutDropdownContent component ---
interface LoggedOutDropdownContentProps {
  onLoginClick: () => void;
  side?: MenuSide;
  align?: MenuAlign;
  sideOffset?: number;
  historyCount?: number;
  watchlistCount?: number;
  onInstallClick?: () => void;
  showInstall?: boolean;
}

export function LoggedOutDropdownContent({
  onLoginClick,
  side,
  align,
  sideOffset,
  historyCount,
  watchlistCount,
  onInstallClick,
  showInstall,
}: LoggedOutDropdownContentProps) {
  return (
    <DropdownMenuContent side={side} align={align} sideOffset={sideOffset} className={contentClass}>
      <div className="mb-1.5 rounded-xl border border-primary/15 bg-linear-to-br from-primary/20 via-primary/5 to-transparent p-3.5">
        <div className="flex flex-col gap-1 select-none">
          <span className="text-[15px] font-black tracking-tight text-foreground">
            Welcome to Binge Cloud
          </span>
          <span className="text-xs leading-relaxed text-muted-foreground">
            Sign in to sync your list and progress across devices.
          </span>
        </div>
        <DropdownMenuItem
          onClick={onLoginClick}
          className="mt-3 h-10 justify-center rounded-lg bg-primary font-bold text-white shadow-md shadow-primary/30 hover:bg-blue-700 focus:bg-blue-700 data-highlighted:bg-blue-700"
        >
          <LogIn className="size-4" />
          <span>Sign in or create account</span>
        </DropdownMenuItem>
      </div>
      <MenuLink
        href="/watch-later"
        icon={Bookmark}
        label="My List"
        count={watchlistCount}
        className="lg:hidden"
      />
      <MenuLink href="/history" icon={Clock} label="Watch history" count={historyCount} />
      {showInstall && onInstallClick && <InstallItem onClick={onInstallClick} />}
    </DropdownMenuContent>
  );
}
