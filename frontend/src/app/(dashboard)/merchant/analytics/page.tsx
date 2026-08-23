"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, TrendingUp, DollarSign, Activity, CreditCard } from "lucide-react";
import { api } from "@/services/api";
import { StatCard } from "@/components/widgets/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { TurnoverAreaChart, DistributionPieChart } from "@/components/charts/charts";
import type { ChartPoint, DistributionPoint, Transaction } from "@/types";

// Аналитика трейдера: оборот, конверсия и распределение по статусам/дням.
export default function MerchantAnalyticsPage() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["merchant-dashboard"],
    queryFn: () => api.getMerchantDashboard(),
    refetchInterval: 30000,
  });

  const { data: txData } = useQuery({
    queryKey: ["merchant-transactions", "analytics"],
    queryFn: () => api.getMerchantTransactions(),
    refetchInterval: 30000,
  });

  const transactions = useMemo(() => (Array.isArray(txData) ? txData : []), [txData]);

  // Оборот по дням за последние 7 дней (агрегируем оплаченные транзакции).
  const dailyTurnover: ChartPoint[] = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    return days.map((d) => {
      const key = d.toISOString().slice(0, 10);
      const value = transactions
        .filter((t) => t.status === "PAID" && t.created_at.slice(0, 10) === key)
        .reduce((sum, t) => sum + t.amount, 0);
      return { label: d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" }), value };
    });
  }, [transactions]);

  // Распределение по статусам.
  const byStatus: DistributionPoint[] = useMemo(() => {
    const counts = new Map<string, number>();
    transactions.forEach((t: Transaction) => {
      counts.set(t.status, (counts.get(t.status) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <BarChart3 className="h-6 w-6 text-primary" />
          Аналитика
        </h1>
        <p className="text-muted-foreground">Показатели вашей торговой активности</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Оборот" value={dashboard?.turnover ?? 0} format="currency" icon={DollarSign} />
          <StatCard title="Транзакции" value={dashboard?.transaction_count ?? 0} format="number" icon={Activity} />
          <StatCard title="Успешных" value={dashboard?.paid_count ?? 0} format="number" icon={TrendingUp} />
          <StatCard title="Конверсия" value={dashboard?.conversion_rate ?? 0} format="percent" icon={CreditCard} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Оборот за 7 дней</CardTitle>
          </CardHeader>
          <CardContent>
            <TurnoverAreaChart data={dailyTurnover} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>По статусам</CardTitle>
          </CardHeader>
          <CardContent>
            {byStatus.length ? (
              <DistributionPieChart data={byStatus} title="Статусы" />
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">Нет данных</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
