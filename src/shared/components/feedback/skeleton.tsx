import type {
  ComponentProps,
} from "react";

import {
  cn,
} from "@/shared/utils/cn";

interface SkeletonListProps {
  rows?: number;
  className?: string;
}

interface SkeletonRowProps {
  compact?: boolean;
}

/**
 * Surface de base des états d'attente. Le balayage est volontairement discret
 * pour préserver la lisibilité des écrans d'administration denses.
 */
export function Skeleton({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-lg bg-muted",
        "after:absolute after:inset-0 after:-translate-x-full",
        "after:bg-linear-to-r after:from-transparent after:via-card/70 after:to-transparent",
        "after:animate-[heritia-skeleton_1.8s_ease-in-out_infinite]",
        "motion-reduce:after:animate-none",
        className,
      )}
      {...props}
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement de la carte"
      className="rounded-xl border bg-card p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-start justify-between gap-4">
        <Skeleton className="size-10 rounded-xl" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-5 h-4 w-2/3" />
      <Skeleton className="mt-3 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-4/5" />
      <span className="sr-only">
        Chargement en cours
      </span>
    </div>
  );
}

// La ligne conserve une structure compatible avec une liste ou un tableau.
export function SkeletonRow({
  compact = false,
}: SkeletonRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-card",
        compact ? "p-3" : "p-4",
      )}
    >
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="mt-2 h-3 w-2/3" />
      </div>
      <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
    </div>
  );
}

// Le nombre de lignes reste configurable sans introduire de délai artificiel.
export function ListSkeleton({
  rows = 3,
  className,
}: SkeletonListProps) {
  return (
    <div
      role="status"
      aria-label="Chargement de la liste"
      className={cn(
        "space-y-3",
        className,
      )}
    >
      {Array.from(
        { length: rows },
        (_, index) => (
          <SkeletonRow
            key={index}
            compact
          />
        ),
      )}
      <span className="sr-only">
        Chargement en cours
      </span>
    </div>
  );
}

// Reproduit la hiérarchie d'un profil sans présumer de ses données finales.
export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement du profil"
      className="rounded-xl border bg-card p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-4 w-36 max-w-full" />
          <Skeleton className="mt-2 h-3 w-52 max-w-[80%]" />
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-4 w-28" />
        </div>
      </div>
      <span className="sr-only">
        Chargement en cours
      </span>
    </div>
  );
}

// Regroupe trois indicateurs pour préserver la grille d'un dashboard.
export function StatsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement des statistiques"
      className="grid gap-3 sm:grid-cols-3"
    >
      {Array.from(
        { length: 3 },
        (_, index) => (
          <div
            key={index}
            className="rounded-xl border bg-card p-4 shadow-[var(--shadow-sm)]"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
            <Skeleton className="mt-5 h-7 w-24" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ),
      )}
      <span className="sr-only">
        Chargement en cours
      </span>
    </div>
  );
}
