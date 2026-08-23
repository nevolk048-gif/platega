"use client";

import { useState } from "react";
import { Smartphone, Plus, Trash2, Wifi, WifiOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

interface Device {
  id: string;
  name: string;
  online: boolean;
  last_seen: string;
}

// Устройства трейдера: телефоны с приложением для парсинга СМС о поступлениях.
export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([
    { id: "1", name: "Pixel 7 — SIM МТС", online: true, last_seen: new Date().toISOString() },
    { id: "2", name: "Redmi Note 12 — SIM Тинькофф", online: false, last_seen: new Date(Date.now() - 3600_000).toISOString() },
  ]);

  const addDevice = () => {
    const id = crypto.randomUUID();
    setDevices((d) => [...d, { id, name: `Новое устройство ${d.length + 1}`, online: false, last_seen: new Date().toISOString() }]);
    toast.success("Устройство добавлено. Отсканируйте QR в приложении для привязки.");
  };

  const removeDevice = (id: string) => {
    setDevices((d) => d.filter((x) => x.id !== id));
    toast("Устройство удалено");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Smartphone className="h-6 w-6 text-primary" />
            Устройства
          </h1>
          <p className="text-muted-foreground">Телефоны для автоматического подтверждения поступлений</p>
        </div>
        <Button onClick={addDevice} className="gap-2">
          <Plus className="h-4 w-4" />
          Добавить
        </Button>
      </div>

      {devices.length === 0 ? (
        <EmptyState
          icon={Smartphone}
          title="Нет устройств"
          description="Добавьте телефон, чтобы автоматически подтверждать поступления по СМС."
        />
      ) : (
        <div className="space-y-3">
          {devices.map((d) => (
            <Card key={d.id}>
              <CardContent className="flex items-center gap-4 py-4">
                <div className={d.online ? "rounded-lg bg-emerald-500/10 p-2.5" : "rounded-lg bg-muted p-2.5"}>
                  {d.online ? (
                    <Wifi className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <WifiOff className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{d.name}</p>
                  <p className="text-xs text-muted-foreground">Активность: {formatDate(d.last_seen)}</p>
                </div>
                <Badge status={d.online ? "ACTIVE" : "INACTIVE"}>{d.online ? "Онлайн" : "Оффлайн"}</Badge>
                <Button variant="ghost" size="icon" onClick={() => removeDevice(d.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
