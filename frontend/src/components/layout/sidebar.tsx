"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Building2,
  CreditCard,
  Route,
  DollarSign,
  Activity,
  Users,
  FlaskConical,
  FileText,
  Zap,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  BarChart3,
  Wallet,
  History,
  Dices,
  Smartphone,
  Settings,
  Store,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthState } from "@/stores/auth-store";

type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string }>; badge?: string };
type NavGroup = { title?: string; items: NavItem[] };

// Навигация внутреннего персонала площадки (owner/admin/support/analyst).
const staffNavigation = [
  { key: "dashboard", href: "/", icon: LayoutDashboard },
  { key: "transactions", href: "/transactions", icon: ArrowLeftRight },
  { key: "providers", href: "/providers", icon: Building2 },
  { key: "casinos", href: "/casinos", icon: CreditCard },
  { key: "requisites", href: "/requisites", icon: CreditCard },
  { key: "routing", href: "/routing", icon: Route },
  { key: "disputes", href: "/disputes", icon: AlertTriangle },
  { key: "finance", href: "/finance", icon: DollarSign },
  { key: "monitoring", href: "/monitoring", icon: Activity },
  { key: "integrationLogs", href: "/integration-logs", icon: FileText },
  { key: "admin", href: "/admin", icon: Users },
  { key: "sandbox", href: "/sandbox", icon: FlaskConical },
];

// Навигация трейдера (P2P): приём/выплаты, аналитика, игры и настройки.
const traderGroups: NavGroup[] = [
  {
    title: "Основное",
    items: [
      { label: "Главная", href: "/merchant", icon: Home },
      { label: "USDT to FIAT", href: "/merchant/payin", icon: ArrowUpRight },
      { label: "FIAT to USDT", href: "/merchant/payout", icon: ArrowDownLeft },
      { label: "Аналитика", href: "/merchant/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Финансы",
    items: [
      { label: "Балансы", href: "/merchant/balances", icon: Wallet },
      { label: "История", href: "/merchant/transactions", icon: History },
    ],
  },
  {
    title: "Игры",
    items: [{ label: "Рулетка", href: "/merchant/roulette", icon: Dices }],
  },
  {
    title: "Помощь",
    items: [{ label: "Споры", href: "/disputes", icon: AlertTriangle }],
  },
  {
    title: "Настройки",
    items: [
      { label: "Устройства", href: "/merchant/devices", icon: Smartphone },
      { label: "Реквизиты", href: "/merchant/requisites", icon: CreditCard },
      { label: "Профиль", href: "/merchant/profile", icon: Settings },
    ],
  },
];

// Навигация владельца магазинов.
const merchantGroups: NavGroup[] = [
  {
    items: [
      { label: "Главная", href: "/merchant", icon: Home },
      { label: "Магазины", href: "/merchant/stores", icon: Store },
      { label: "P2P Трейдинг", href: "/merchant/payin", icon: ArrowLeftRight, badge: "LIVE" },
      { label: "Рефералы", href: "/merchant/referrals", icon: Users },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { t } = useI18n();
  const user = useAuthStore((s: AuthState) => s.user);

  const isMerchant = user?.role === "MERCHANT";
  // Трейдер видит P2P-панель, владелец магазина — панель магазинов.
  const isStoreOwner = user?.merchant_type === "merchant";
  const groups: NavGroup[] | null = isMerchant
    ? isStoreOwner
      ? merchantGroups
      : traderGroups
    : null;

  const isItemActive = (href: string) =>
    href === "/" || href === "/merchant"
      ? pathname === href
      : pathname.startsWith(href);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.2 }}
      className="fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border bg-sidebar"
    >
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-sm font-bold tracking-tight">BrudaPay</p>
            <p className="text-[10px] text-muted-foreground">{t("enterpriseAggregator")}</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto p-3">
        {groups
          ? groups.map((group, gi) => (
              <div key={group.title ?? gi} className="space-y-1">
                {!collapsed && group.title && (
                  <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.title}
                  </p>
                )}
                {group.items.map((item) => {
                  const active = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-sidebar-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="flex-1">{item.label}</span>}
                      {!collapsed && item.badge && (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))
          : staffNavigation.map((item) => {
              const active = isItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-sidebar-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{t(item.key)}</span>}
                </Link>
              );
            })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex h-12 items-center justify-center border-t border-border text-muted-foreground hover:text-foreground transition-colors"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </motion.aside>
  );
}
