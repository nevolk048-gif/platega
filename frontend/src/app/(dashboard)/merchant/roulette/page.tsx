"use client";

import { useState } from "react";
import { Dices, Gift } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Колесо фортуны: развлекательная механика для активных трейдеров.
// Приз определяется на клиенте; в проде результат должен приходить с бэкенда.
const SEGMENTS = [
  { label: "+5 USDT", color: "#8b5cf6" },
  { label: "Ничего", color: "#334155" },
  { label: "+1 USDT", color: "#06b6d4" },
  { label: "x2 бонус", color: "#10b981" },
  { label: "+10 USDT", color: "#f59e0b" },
  { label: "Ничего", color: "#334155" },
  { label: "+2 USDT", color: "#ec4899" },
  { label: "Джекпот", color: "#ef4444" },
];

const SEGMENT_ANGLE = 360 / SEGMENTS.length;

export default function RoulettePage() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinsLeft, setSpinsLeft] = useState(3);

  const spin = () => {
    if (spinning || spinsLeft <= 0) return;
    setSpinning(true);
    setSpinsLeft((n) => n - 1);

    const winning = Math.floor(Math.random() * SEGMENTS.length);
    // 5 полных оборотов + позиционирование выигрышного сегмента под указателем сверху.
    const target = 360 * 5 + (360 - winning * SEGMENT_ANGLE - SEGMENT_ANGLE / 2);
    setRotation((prev) => prev + target);

    setTimeout(() => {
      setSpinning(false);
      const prize = SEGMENTS[winning].label;
      if (prize === "Ничего") toast("Повезёт в следующий раз");
      else toast.success(`Выигрыш: ${prize}`);
    }, 4200);
  };

  // Конический градиент для секторов колеса.
  const gradient = SEGMENTS.map((s, i) => `${s.color} ${i * SEGMENT_ANGLE}deg ${(i + 1) * SEGMENT_ANGLE}deg`).join(", ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Dices className="h-6 w-6 text-primary" />
          Рулетка
        </h1>
        <p className="text-muted-foreground">Колесо фортуны — крутите и выигрывайте бонусы</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="flex flex-col items-center gap-6 py-10">
            <div className="relative">
              {/* Указатель */}
              <div className="absolute left-1/2 top-0 z-10 h-0 w-0 -translate-x-1/2 -translate-y-1 border-x-[12px] border-t-[20px] border-x-transparent border-t-primary" />
              <div
                className="h-72 w-72 rounded-full border-4 border-border shadow-xl transition-transform duration-[4000ms] ease-out"
                style={{
                  background: `conic-gradient(${gradient})`,
                  transform: `rotate(${rotation}deg)`,
                }}
              />
              <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-border bg-card">
                <Gift className="h-6 w-6 text-primary" />
              </div>
            </div>

            <Button size="lg" onClick={spin} disabled={spinning || spinsLeft <= 0}>
              {spinning ? "Крутится..." : spinsLeft > 0 ? "Крутить колесо" : "Спины закончились"}
            </Button>
            <p className="text-sm text-muted-foreground">Осталось спинов сегодня: {spinsLeft}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Призы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {SEGMENTS.filter((s) => s.label !== "Ничего").map((s, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                <span>{s.label}</span>
              </div>
            ))}
            <p className="pt-3 text-xs text-muted-foreground">
              Бесплатные спины начисляются за активность. Приходите завтра за новыми.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
