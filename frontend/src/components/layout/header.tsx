"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Search, Bell, Sun, Moon, LogOut, Command, BookOpen, Wallet, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth-store";
import { useThemeStore } from "@/stores/theme-store";
import { api } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { CommandPalette } from "./command-palette";
import { LanguageSwitcher } from "@/components/language-switcher";

export function Header() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { resolvedTheme, setTheme } = useThemeStore();
  const [cmdOpen, setCmdOpen] = useState(false);

  const isMerchant = user?.role === "MERCHANT";
  // Для мерчанта/трейдера показываем рабочий баланс и страховой депозит в хедере.
  const { data: dashboard } = useQuery({
    queryKey: ["merchant-dashboard"],
    queryFn: () => api.getMerchantDashboard(),
    enabled: isMerchant,
    refetchInterval: 30000,
  });
  const currency = dashboard?.currency ?? "USD";


  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 backdrop-blur-xl px-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search transactions, providers..."
            className="pl-9 bg-muted/50 border-transparent focus:border-border"
            onFocus={() => setCmdOpen(true)}
            readOnly
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex h-5 items-center gap-1 rounded border border-border bg-muted px-1.5 text-[10px] text-muted-foreground">
            <Command className="h-3 w-3" />K
          </kbd>
        </div>

        <div className="flex items-center gap-2">
          {isMerchant && (
            <div className="hidden md:flex items-center gap-2 mr-1">
              <Link
                href="/merchant/balances"
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 hover:bg-accent transition-colors"
                title="Рабочий баланс"
              >
                <Wallet className="h-4 w-4 text-primary" />
                <div className="text-right leading-tight">
                  <p className="text-[10px] text-muted-foreground">Рабочий баланс</p>
                  <p className="text-sm font-semibold">
                    {formatCurrency(dashboard?.balance ?? 0, currency)}
                  </p>
                </div>
              </Link>
              <Link
                href="/merchant"
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 hover:bg-accent transition-colors"
                title="Страховой депозит"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <div className="text-right leading-tight">
                  <p className="text-[10px] text-muted-foreground">Страховой депозит</p>
                  <p className="text-sm font-semibold">
                    {formatCurrency(dashboard?.profile?.insurance_deposit ?? 0, currency)}
                  </p>
                </div>
              </Link>
            </div>
          )}
          {isMerchant && (
            <Link
              href="/docs"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <BookOpen className="h-4 w-4" />
              Документация
            </Link>
          )}
          <LanguageSwitcher />

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button variant="ghost" size="icon">
            <Bell className="h-4 w-4" />
          </Button>
          <div className="hidden sm:flex items-center gap-3 ml-2 pl-4 border-l border-border">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.email}</p>
              <p className="text-xs text-muted-foreground">{user?.role}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>
      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}
