import { cn } from "@/lib/utils";

export const DncWarningBanner = () => {
    return (
        <div className="w-full bg-destructive/10 border-l-4 border-destructive p-4 flex items-center mb-6 rounded-r-lg">
            <span className="text-xl mr-3">⛔</span>
            <p className="text-destructive font-medium text-sm">DNC Flag — This lead is on the Do Not Call list. AI outreach is blocked. Proceed with caution.</p>
        </div>
    )
}

export const ReviewRequiredBanner = ({ onTakeOver }) => {
    return (
        <div className="w-full bg-amber-500/10 border-l-4 border-amber-500 p-4 flex items-center justify-between mb-6 rounded-r-lg">
            <div className="flex items-center">
                <span className="text-xl mr-3">⚠️</span>
                <p className="text-amber-700 dark:text-amber-400 font-medium text-sm">Human Review Required — The AI flagged this conversation. Review and handle manually.</p>
            </div>
            <button
                onClick={onTakeOver}
                className="text-sm border border-amber-500 text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-md hover:bg-amber-500/20 font-medium whitespace-nowrap min-h-[44px]"
            >
                Take Over Thread
            </button>
        </div>
    )
}

export const AiHandlingBanner = ({ onTakeOver }) => {
    return (
        <div className="w-full bg-blue-500/10 border border-blue-500/20 px-4 py-2.5 rounded-lg flex items-center justify-between mb-4">
            <div className="flex items-center font-medium text-sm text-blue-700 dark:text-blue-400">
                <span className="mr-2 border border-blue-500/30 rounded px-1.5 py-0.5 text-xs">🤖 AI</span>
                AI SDR is managing this conversation
            </div>
            <button
                onClick={onTakeOver}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline underline-offset-2 min-h-[44px] px-2"
            >
                Take Over
            </button>
        </div>
    )
}

export function StatusTagBadge({ status }) {
    const map = {
        hot: { label: "🔥 Hot", className: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-transparent" },
        warm: { label: "🌡️ Warm", className: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-transparent" },
        not_ready: { label: "⏸️ Not Ready", className: "bg-slate-500/15 text-slate-600 dark:text-slate-400 border-transparent" },
        dormant: { label: "💤 Dormant", className: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-transparent" }
    };
    const s = map[status];
    if (!s) return <span className="inline-flex items-center rounded-full border border-border bg-transparent px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">Unclassified</span>;

    return (
        <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", s.className)}>
            {s.label}
        </span>
    );
}

export function PipelineStageBadge({ stage }) {
    const map = {
        new: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
        contacted: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
        warm: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        hot: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
        booked: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
        closed: "bg-teal-600/15 text-teal-700 dark:text-teal-400",
    }
    const color = map[stage] || "bg-muted text-muted-foreground";
    return (
        <span className={cn("inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold capitalize", color)}>
            {stage}
        </span>
    )
}
