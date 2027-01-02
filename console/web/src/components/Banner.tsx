import { cn } from "@/lib/utils";

export function Banner({ kind, children }: { kind: "error" | "success" | "warning"; children: React.ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "enter mb-4 rounded-md border px-3 py-2 text-sm",
        kind === "error" && "border-destructive bg-destructive/10 text-destructive",
        kind === "success" && "border-success bg-success/10 text-success",
        kind === "warning" && "border-warning bg-warning/10 text-warning",
      )}
    >
      {children}
    </div>
  );
}
