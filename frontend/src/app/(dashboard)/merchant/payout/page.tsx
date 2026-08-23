"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowDownLeft, Clock, CheckCircle2, XCircle, Power, Send } from "lucide-react";
import { api } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { StatCard } from "@/components/widgets/stat-card";
import { TableSkeleton, EmptyState } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Transaction, TransactionStatus } from "@/types";

// Выплаты (FIAT → USDT): трейдер отправляет FIAT клиенту со своего счёта,
// подтверждает отправку и списывает USDT.
const STATUS_TABS: { key: "active" | "completed" | "all"; label: string }[] = [
  { key: "active", label: "Активные" },
  { key: "completed", label: "Завершённые" },
  { key: "all", label: "Все" },
];

const ACTIVE_STATUSES: TransactionStatus[] = ["NEW", "ASSIGNED", "WAITING_PAYMENT"];

export default function PayoutPage() {
  const [tab, setTab] = useState<"active" | "completed" | "all">("active");
  const [online, setOnline] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["merchant-transactions", "payout"],
    queryFn: () => api.getMerchantTransactions({ direction: "payout" }),
    refetchInterval: 15000,
  });

  const transactions = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const filtered = useMemo(() => {
    if (tab === "all") return transactions;
    if (tab === "active") return transactions.filter((t) => ACTIVE_STATUSES.includes(t.status));
    return transactions.filter((t) => t.status === "PAID");
  }, [transactions, tab]);

  const stats = useMemo(() => {
    const paid = transactions.filter((t) => t.status === "PAID");
    const active = transactions.filter((t) => ACTIVE_STATUSES.includes(t.status));
    const volume = paid.reduce((sum, t) => sum + t.amount, 0);
    return {
      active: active.length,
      completed: paid.length,
      volume,
      conversion: transactions.length ? (paid.length / transactions.length) * 100 : 0,
    };
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <ArrowDownLeft className="h-6 w-6 text-cyan-500" />
            FIAT to USDT
          </h1>
          <p className="text-muted-foreground">Выплаты — вы отправляете FIAT и списываете USDT</p>
        </div>
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
          <Power className={online ? "h-4 w-4 text-emerald-500" : "h-4 w-4 text-muted-foreground"} />
          <span className="text-sm font-medium">{online ? "Выплаты включены" : "Выплаты выключены"}</span>
          <Switch checked={online} onCheckedChange={setOnline} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Активные заявки" value={stats.active} format="number" icon={Clock} />
        <StatCard title="Завершено" value={stats.completed} format="number" icon={CheckCircle2} />
        <StatCard title="Объём (выплачено)" value={stats.volume} format="currency" icon={ArrowDownLeft} />
        <StatCard title="Конверсия" value={stats.conversion} format="percent" icon={CheckCircle2} />
      </div>

      <div className="flex gap-2">
        {STATUS_TABS.map((s) => (
          <button
            key={s.key}
            onClick={() => setTab(s.key)}
            className={
              tab === s.key
                ? "rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                : "rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent"
            }
          >
            {s.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ArrowDownLeft}
          title="Нет заявок на выплату"
          description="Заявки на выплату появятся здесь, как только поступит трафик."
        />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {filtered.map((tx) => (
            <PayoutCard key={tx.id} tx={tx} />
          ))}
        </motion.div>
      )}
    </div>
  );
}

function PayoutCard({ tx }: { tx: Transaction }) {
  const isActive = ACTIVE_STATUSES.includes(tx.status);
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center gap-4 py-4">
        <div className="flex-1 min-w-[160px]">
          <p className="text-xs text-muted-foreground">Заявка</p>
          <p className="font-mono text-sm">{tx.external_id ?? tx.id.slice(0, 8)}</p>
        </div>
        <div className="min-w-[120px]">
          <p className="text-xs text-muted-foreground">Сумма</p>
          <p className="text-lg font-semibold">{formatCurrency(tx.amount, tx.currency)}</p>
        </div>
        <div className="min-w-[120px]">
          <p className="text-xs text-muted-foreground">Реквизит получателя</p>
          <p className="text-sm">{tx.requisite_bank ?? "—"}</p>
        </div>
        <div className="min-w-[120px]">
          <p className="text-xs text-muted-foreground">Создана</p>
          <p className="text-sm text-muted-foreground">{formatDate(tx.created_at)}</p>
        </div>
        <Badge status={tx.status}>{tx.status}</Badge>
        {isActive && (
          <div className="flex gap-2">
            <Button size="sm" className="gap-1">
              <Send className="h-4 w-4" />
              Отправлено
            </Button>
            <Button size="sm" variant="outline" className="gap-1">
              <XCircle className="h-4 w-4" />
              Отклонить
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
