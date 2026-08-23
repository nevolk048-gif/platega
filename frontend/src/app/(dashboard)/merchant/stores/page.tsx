"use client";

import { useState } from "react";
import { Store, Plus, Globe, KeyRound, Copy, Power } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/ui/skeleton";
import { toast } from "sonner";

interface StoreItem {
  id: string;
  name: string;
  domain: string;
  api_key: string;
  active: boolean;
}

// Магазины владельца: точки приёма трафика с отдельными API-ключами.
export default function StoresPage() {
  const [stores, setStores] = useState<StoreItem[]>([
    { id: "1", name: "Main Shop", domain: "shop.example.com", api_key: "pk_live_9f2a...c71b", active: true },
    { id: "2", name: "Test Store", domain: "test.example.com", api_key: "pk_test_1b8e...44da", active: false },
  ]);

  const addStore = () => {
    const id = crypto.randomUUID();
    setStores((s) => [
      ...s,
      { id, name: `Магазин ${s.length + 1}`, domain: "new-store.example.com", api_key: `pk_live_${id.slice(0, 8)}`, active: false },
    ]);
    toast.success("Магазин создан");
  };

  const toggle = (id: string) =>
    setStores((s) => s.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast("API-ключ скопирован");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Store className="h-6 w-6 text-primary" />
            Магазины
          </h1>
          <p className="text-muted-foreground">Точки приёма платежей и их API-ключи</p>
        </div>
        <Button onClick={addStore} className="gap-2">
          <Plus className="h-4 w-4" />
          Новый магазин
        </Button>
      </div>

      {stores.length === 0 ? (
        <EmptyState icon={Store} title="Нет магазинов" description="Создайте первый магазин, чтобы начать принимать платежи." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {stores.map((s) => (
            <Card key={s.id}>
              <CardContent className="space-y-4 py-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2.5">
                      <Store className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{s.name}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Globe className="h-3 w-3" />
                        {s.domain}
                      </p>
                    </div>
                  </div>
                  <Badge status={s.active ? "ACTIVE" : "INACTIVE"}>{s.active ? "Активен" : "Выключен"}</Badge>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                  <KeyRound className="h-4 w-4 text-muted-foreground" />
                  <code className="flex-1 truncate text-xs">{s.api_key}</code>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyKey(s.api_key)}>
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Power className="h-4 w-4" />
                    Приём платежей
                  </span>
                  <Switch checked={s.active} onCheckedChange={() => toggle(s.id)} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
