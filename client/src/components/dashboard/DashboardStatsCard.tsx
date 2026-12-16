import React from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";

interface DashboardStatsCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  icon: React.ReactNode;
  accent?: "teal" | "emerald" | "slate" | "amber";
  className?: string;
}

const accentMap: Record<NonNullable<DashboardStatsCardProps["accent"]>, string> = {
  teal: "bg-teal-soft text-teal border-teal-border",
  emerald:
    "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] dark:bg-[#064E3B]/45 dark:text-[#6EE7B7] dark:border-[#065F46]",
  slate:
    "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]",
  amber:
    "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#451A03]/50 dark:text-[#FCD34D] dark:border-[#78350F]",
};

export function DashboardStatsCard({
  title,
  value,
  subtitle,
  icon,
  accent = "teal",
  className,
}: DashboardStatsCardProps) {
  return (
    <Card className={cn("p-5 transition-shadow hover:shadow-elevated/30", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-ink-secondary">{title}</p>
          <p className="mt-2 font-display text-[28px] font-bold leading-none tracking-tight text-ink">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border",
            accentMap[accent]
          )}
        >
          {icon}
        </div>
      </div>
      <p className="mt-3 text-[12px] text-ink-muted">{subtitle}</p>
    </Card>
  );
}
