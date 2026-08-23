"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Wallet, Snowflake, ShieldCheck, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { api } from "@/services/api";
import { StatCard } from "@/components/widgets/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCardSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

// Балансы трейдера: рабочий баланс, заморозка и страховой депозит.
export default function BalancesPage() {
  const queryClient = useQueryClient();
  const [topupAmount, setTopupAmount] = useState(100);

  const { data, isLoading } = useQuery({
    queryKey: ["merchant-dashboard"],
    queryFn: () => api.getMerchantDashboard(),
    refetchInterval: 30000,
  });

  const topupMutation = useMutation({
    mutationFn: (amount: number) => api.topUpInsurance(amount),
    onSuccess: () => {
      toast.success("Страховой депозит пополнен");
      queryClient.invalidateQueries({ queryKey: ["merchant-dashboard"] });
    },
    onError: () => toast.error("Не удалось пополнить депозит"),
  });

  const currency = data?.currency ?? "USD";
  const insuranceDeposit = data?.profile?.insurance_deposit ?? 0;
  const insuranceRequired = data?.profile?.insurance_required ?? 100;
  const progress = insuranceRequired > 0 ? Math.min(100, (insuranceDeposit / insuranceRequired) * 100) : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Wallet className="h-6 w-6 text-primary" />
          Балансы
        </h1>
        <p className="text-muted-foreground">Управление средствами и страховым депозитом</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard title="Рабочий баланс" value={data?.balance ?? 0} format="currency" icon={Wallet} />
          <StatCard title="Заморожено" value={data?.frozen_balance ?? 0} format="currency" icon={Snowflake} />
          <StatCard title="Страховой депозит" value={insuranceDeposit} format="currency" icon={ShieldCheck} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Пополнение и вывод</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Button className="flex-1 gap-2" onClick={() => toast("Пополнение скоро будет доступно")}>
                <ArrowDownToLine className="h-4 w-4" />
                Пополнить
              </Button>
              <Button variant="outline" className="flex-1 gap-2" onClick={() => toast("Вывод скоро будет доступен")}>
                <ArrowUpFromLine className="h-4 w-4" />
                Вывести
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Пополнение и вывод USDT проходят через ваш криптокошелёк. Комиссия сети оплачивается отдельно.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Страховой депозит
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-muted-foreground">Внесено</span>
                <span className="font-medium">
                  {formatCurrency(insuranceDeposit, currency)} / {formatCurrency(insuranceRequired, currency)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-accent">
                <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                topupMutation.mutate(topupAmount);
              }}
              className="flex items-end gap-2"
            >
              <div className="flex-1">
                <label className="text-sm font-medium">Сумма пополнения</label>
                <Input
                  type="number"
                  min={1}
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(parseFloat(e.target.value) || 0)}
                />
              </div>
              <Button type="submit" disabled={topupMutation.isPending}>
                {topupMutation.isPending ? "Пополнение..." : "Пополнить"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
