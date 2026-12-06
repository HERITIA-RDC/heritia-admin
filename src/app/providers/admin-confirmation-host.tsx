import { useEffect, useRef, useState } from "react";
import {
  registerAdminConfirmation,
  type AdminConfirmation,
} from "@/services/api/admin-confirmation";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";

interface PendingConfirmation {
  id: number;
  details: AdminConfirmation;
  resolve: (confirmed: boolean) => void;
}

export function AdminConfirmationHost() {
  const queue = useRef<PendingConfirmation[]>([]);
  const nextId = useRef(0);
  const [current, setCurrent] = useState<PendingConfirmation | null>(null);

  useEffect(() => {
    const unregister = registerAdminConfirmation((details) => new Promise((resolve) => {
      queue.current.push({ id: ++nextId.current, details, resolve });
      if (queue.current.length === 1) setCurrent(queue.current[0]);
    }));
    return () => {
      unregister();
      for (const item of queue.current) item.resolve(false);
      queue.current = [];
    };
  }, []);

  const settle = (id: number, confirmed: boolean) => {
    if (queue.current[0]?.id !== id) return;
    queue.current.shift()?.resolve(confirmed);
    setCurrent(queue.current[0] ?? null);
  };

  return <ConfirmDialog
    open={Boolean(current)}
    onOpenChange={(open) => {
      if (!open && current) settle(current.id, false);
    }}
    title={current?.details.title ?? "Confirmer cette action ?"}
    description={current?.details.description ?? ""}
    confirmLabel={current?.details.confirmLabel}
    variant={current?.details.variant}
    onConfirm={() => {
      if (current) settle(current.id, true);
    }}
  />;
}
