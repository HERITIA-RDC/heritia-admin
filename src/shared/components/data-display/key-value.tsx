import type { ReactNode } from "react";
export function KeyValue({ label, value }: { label: string; value: ReactNode }) { return <div className="flex items-start justify-between gap-6 border-b py-3 last:border-0"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-right text-sm font-medium">{value}</dd></div>; }
