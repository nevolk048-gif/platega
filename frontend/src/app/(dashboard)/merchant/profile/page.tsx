"use client";

import { useQuery } from "@tanstack/react-query";
import { Settings, User, Mail, Shield, KeyRound, Bell } from "lucide-react";
import { api } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useState } from "react";

// Профиль трейдера: базовые данные аккаунта, безопасность и уведомления.
export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const [notifyPayin, setNotifyPayin] = useState(true);
  const [notifyDisputes, setNotifyDisputes] = useState(true);

  const { data: dashboard } = useQuery({
    queryKey: ["merchant-dashboard"],
    queryFn: () => api.getMerchantDashboard(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Settings className="h-6 w-6 text-primary" />
          Профиль
        </h1>
        <p className="text-muted-foreground">Настройки аккаунта и безопасность</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Данные аккаунта
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={user?.email ?? ""} readOnly className="pl-9" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Роль</label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={dashboard?.profile?.name ?? user?.role ?? ""} readOnly className="pl-9" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              Безопасность
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start gap-2" onClick={() => toast("Смена пароля скоро будет доступна")}>
              <KeyRound className="h-4 w-4" />
              Сменить пароль
            </Button>
            <Button variant="outline" className="w-full justify-start gap-2" onClick={() => toast("2FA скоро будет доступна")}>
              <Shield className="h-4 w-4" />
              Двухфакторная аутентификация
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Уведомления
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Новые заявки на приём</p>
                <p className="text-xs text-muted-foreground">Уведомлять о входящих платежах</p>
              </div>
              <Switch checked={notifyPayin} onCheckedChange={setNotifyPayin} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Споры</p>
                <p className="text-xs text-muted-foreground">Уведомлять об открытых спорах</p>
              </div>
              <Switch checked={notifyDisputes} onCheckedChange={setNotifyDisputes} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
