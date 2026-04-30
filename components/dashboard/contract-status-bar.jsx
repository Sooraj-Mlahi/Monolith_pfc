"use client";

import { CheckCircle2, Mail, Eye } from "lucide-react";

const statusConfig = {
  sent: { label: "Sent", progress: 33, color: "bg-blue-500", icon: Mail },
  opened: { label: "Opened", progress: 66, color: "bg-amber-500", icon: Eye },
  signed: { label: "Signed", progress: 100, color: "bg-green-500", icon: CheckCircle2 },
};

export function ContractStatusBar({ status = "sent" }) {
  const config = statusConfig[status] || statusConfig.sent;
  const Icon = config.icon;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <Icon className="h-4 w-4 text-slate-600" />
          <span className="text-sm font-medium text-slate-700">{config.label}</span>
        </div>
        <span className="text-xs text-slate-500">{config.progress}%</span>
      </div>

      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${config.color} transition-all duration-300 ease-out`}
          style={{ width: `${config.progress}%` }}
        />
      </div>
    </div>
  );
}
