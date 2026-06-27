import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AppShellProps {
  nav: NavItem[];
  roleLabel: string;
  roleColor?: "primary" | "accent" | "secondary" | "info";
  userName: string;
  children: ReactNode;
}

export const AppShell = ({ nav, roleLabel, roleColor = "primary", userName, children }: AppShellProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const displayName = user?.user_metadata?.full_name || userName;
  const initial = (displayName || "U").charAt(0).toUpperCase();
  const handleLogout = async () => {
    await signOut();
    navigate("/", { replace: true });
  };
  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="hidden md:flex w-64 flex-col bg-card border-r border-border">
        <div className="p-5 border-b border-border">
          <Logo />
          <div className={cn(
            "mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold",
            roleColor === "primary" && "bg-primary/15 text-primary",
            roleColor === "accent" && "bg-accent/15 text-accent",
            roleColor === "secondary" && "bg-secondary/15 text-secondary",
            roleColor === "info" && "bg-info/15 text-info",
          )}>
            ● {roleLabel}
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-smooth",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="h-9 w-9 rounded-full bg-gradient-hero text-primary-foreground flex items-center justify-center font-extrabold text-sm">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold truncate">{displayName}</div>
              <div className="text-xs text-muted-foreground truncate">{user?.email ?? "Demo"}</div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Salir">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <div className="md:hidden p-4 border-b border-border bg-card flex items-center justify-between">
          <Logo size="sm" />
          <Button variant="ghost" size="sm" onClick={handleLogout}>Salir</Button>
        </div>
        <div className="p-6 md:p-10 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
