"use client";

import { Users, Copy, Gift, TrendingUp, UserPlus } from "lucide-react";
import { StatCard } from "@/components/widgets/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";

// Реферальная программа владельца магазинов: приглашённые партнёры и начисления.
const REFERRAL_CODE = "BRUDA-REF-4X9K";

const REFERRALS = [
  { id: "1", email: "partner1@example.com", joined: "2026-07-01T10:00:00Z", earned: 320.5, status: "ACTIVE" },
  { id: "2", email: "partner2@example.com", joined: "2026-07-14T14:30:00Z", earned: 85.0, status: "ACTIVE" },
  { id: "3", email: "partner3@example.com", joined: "2026-08-02T09:15:00Z", earned: 0, status: "INACTIVE" },
];

export default function ReferralsPage() {
  const totalEarned = REFERRALS.reduce((s, r) => s + r.earned, 0);
  const activeCount = REFERRALS.filter((r) => r.status === "ACTIVE").length;

  const copyCode = () => {
    navigator.clipboard.writeText(REFERRAL_CODE);
    toast("Реферальный код скопирован");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`https://brudapay.example.com/r/${REFERRAL_CODE}`);
    toast("Реферальная ссылка скопирована");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Users className="h-6 w-6 text-primary" />
          Рефералы
        </h1>
        <p className="text-muted-foreground">Приглашайте партнёров и получайте процент с их оборота</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Всего рефералов" value={REFERRALS.length} format="number" icon={Users} />
        <StatCard title="Активных" value={activeCount} format="number" icon={TrendingUp} />
        <StatCard title="Заработано" value={totalEarned} format="currency" icon={Gift} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Ваша реферальная ссылка
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
            <code className="flex-1 truncate text-sm">https://brudapay.example.com/r/{REFERRAL_CODE}</code>
            <Button variant="outline" size="sm" className="gap-1" onClick={copyLink}>
              <Copy className="h-3.5 w-3.5" />
              Ссылка
            </Button>
            <Button variant="outline" size="sm" className="gap-1" onClick={copyCode}>
              <Copy className="h-3.5 w-3.5" />
              Код
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Вы получаете 10% от комиссии платформы с оборота приглашённых партнёров.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Приглашённые партнёры</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {REFERRALS.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-border px-4 py-3">
              <div className="flex-1 min-w-[180px]">
                <p className="text-sm font-medium">{r.email}</p>
                <p className="text-xs text-muted-foreground">Присоединился: {formatDate(r.joined)}</p>
              </div>
              <div className="min-w-[100px] text-right">
                <p className="text-xs text-muted-foreground">Заработано</p>
                <p className="font-semibold">{formatCurrency(r.earned)}</p>
              </div>
              <Badge status={r.status}>{r.status === "ACTIVE" ? "Активен" : "Неактивен"}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
