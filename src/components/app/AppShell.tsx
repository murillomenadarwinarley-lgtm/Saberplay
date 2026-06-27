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
  roleColor?: string;
  userName: string;
  children: ReactNode;
  hideSidebar?: boolean;
}

const roleColorMap: Record<string, string> = {
  primary: "bg-[#58CC02]/15 text-[#58CC02]",
  accent: "bg-[#1CB0F6]/15 text-[#1CB0F6]",
  secondary: "bg-[#FFC800]/15 text-[#3C3C3C]",
  info: "bg-[#1CB0F6]/15 text-[#1CB0F6]",
  duo: "bg-[#58CC02]/15 text-[#58CC02]",
};

export const AppShell = ({ nav, roleLabel, roleColor = "primary", userName, children, hideSidebar }: AppShellProps) => {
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
    <div className="min-h-screen flex bg-gray-50">
      {!hideSidebar && (
        <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <Logo />
            <div className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${roleColorMap[roleColor] || roleColorMap.primary}`}>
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
                    "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors",
                    active
                      ? "bg-[#58CC02]/10 text-[#58CC02]"
                      : "text-gray-500 hover:bg-gray-100 hover:text-gray-900",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="p-3 border-t border-gray-200">
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#58CC02] to-[#89E219] text-white flex items-center justify-center font-extrabold text-sm">
                {initial}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold truncate text-gray-900">{displayName}</div>
                <div className="text-xs text-gray-500 truncate">{user?.email ?? "Demo"}</div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Salir">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </aside>
      )}
      <main className={cn("flex-1 min-w-0", hideSidebar && "max-w-full")}>
        {!hideSidebar && (
          <div className="md:hidden p-4 border-b border-gray-200 bg-white flex items-center justify-between">
            <Logo size="sm" />
            <Button variant="ghost" size="sm" onClick={handleLogout}>Salir</Button>
          </div>
        )}
        <div className={hideSidebar ? "p-0" : "p-6 md:p-10 max-w-6xl mx-auto"}>
          {children}
        </div>
      </main>
    </div>
  );
};
