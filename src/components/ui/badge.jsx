import * as React from "react";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        outline: "text-foreground",
        hot: "border-transparent bg-rose-500/15 text-rose-600 dark:text-rose-400",
        warm: "border-transparent bg-amber-500/15 text-amber-600 dark:text-amber-400",
        cold: "border-transparent bg-slate-500/15 text-slate-600 dark:text-slate-400",
        dormant: "border-transparent bg-violet-500/15 text-violet-600 dark:text-violet-400",
        success: "border-transparent bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
        info: "border-transparent bg-blue-500/15 text-blue-600 dark:text-blue-400",
        dnc: "border-transparent bg-red-600/15 text-red-600 dark:text-red-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
