import {
  Compass,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
} from "motion/react";

import heritiaSignature from "@/assets/logos/logo-Herita2.png";
import {
  cn,
} from "@/shared/utils/cn";

export type LoaderVariant =
  | "page"
  | "section"
  | "inline"
  | "button";

interface LoaderProps {
  variant?: LoaderVariant;
  label?: string;
  showLabel?: boolean;
  className?: string;
}

interface LoadingMarkProps {
  size: "large" | "medium" | "small";
  inverse?: boolean;
}

// Centralise les dimensions de l'artefact pour conserver les mêmes
// proportions entre les variantes de page, de section et d'action.
const markSizes = {
  large: {
    container: "size-28",
    artifact: "size-16 rounded-[1.25rem]",
    icon: "size-7",
    signature: "size-6",
    signatureImage: "size-4",
  },
  medium: {
    container: "size-20",
    artifact: "size-12 rounded-2xl",
    icon: "size-5",
    signature: "size-5",
    signatureImage: "size-3.5",
  },
  small: {
    container: "size-4",
    artifact: "size-1.5 rounded-full",
    icon: "hidden",
    signature: "hidden",
    signatureImage: "hidden",
  },
} as const;

/**
 * Indicateur de chargement partagé, inspiré de l'artefact mémoire de HERITIA Web.
 * Les variantes réduisent progressivement le niveau de détail sans changer
 * l'identité visuelle du mouvement.
 */
export function Loader({
  variant = "section",
  label = "Chargement en cours",
  showLabel = true,
  className,
}: LoaderProps) {
  const reducedMotion = useReducedMotion();

  if (variant === "button") {
    return (
      <span
        role="status"
        aria-label={label}
        className={cn(
          "inline-flex shrink-0 items-center justify-center",
          className,
        )}
      >
        <LoadingMark
          size="small"
          inverse
        />
        <span className="sr-only">
          {label}
        </span>
      </span>
    );
  }

  if (variant === "inline") {
    return (
      <span
        role="status"
        aria-busy="true"
        className={cn(
          "inline-flex items-center gap-2",
          className,
        )}
      >
        <LoadingMark size="small" />
        {showLabel ? (
          <span className="text-sm text-muted-foreground">
            {label}
          </span>
        ) : (
          <span className="sr-only">
            {label}
          </span>
        )}
      </span>
    );
  }

  const isPageLoader = variant === "page";

  // Le chargement de page occupe une hauteur stable afin d'éviter
  // un changement brutal de mise en page avant l'arrivée du contenu.
  return (
    <motion.div
      role="status"
      aria-busy="true"
      aria-label={label}
      initial={reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.35,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        isPageLoader ? "min-h-[min(32rem,70vh)] gap-6" : "min-h-44 gap-4",
        className,
      )}
    >
      <LoadingMark size={isPageLoader ? "large" : "medium"} />

      {showLabel && (
        <div className="flex flex-col items-center">
          <p
            className={cn(
              "font-semibold tracking-tight text-foreground",
              isPageLoader ? "text-base" : "text-sm",
            )}
          >
            {label}
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-px w-6 bg-border"
            />
            <span className="text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
              HERITIA ADMIN
            </span>
            <span
              aria-hidden="true"
              className="h-px w-6 bg-border"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

function LoadingMark({
  size,
  inverse = false,
}: LoadingMarkProps) {
  const reducedMotion = useReducedMotion();
  const dimensions = markSizes[size];
  const isSmall = size === "small";

  // Les deux orbites reprennent la signature du Loader Web. Leur rythme plus
  // lent convient aux interfaces de gestion et évite d'attirer l'œil inutilement.
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        dimensions.container,
      )}
    >
      {!isSmall && (
        <span className="absolute inset-1 rounded-full bg-primary/10 blur-2xl" />
      )}

      <span
        className={cn(
          "absolute inset-0 rounded-full border",
          inverse ? "border-current/35" : "border-border",
        )}
      />

      <motion.span
        className={cn(
          "absolute rounded-full border border-dashed",
          isSmall ? "-inset-0.5" : "-inset-2",
          inverse ? "border-current/70" : "border-primary/45",
        )}
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{
          duration: isSmall ? 1.2 : 8,
          ease: "linear",
          repeat: Number.POSITIVE_INFINITY,
        }}
      />

      {!isSmall && (
        <motion.span
          className="absolute inset-3 rounded-full border border-border/80"
          animate={reducedMotion ? undefined : { rotate: -360 }}
          transition={{
            duration: 5.5,
            ease: "linear",
            repeat: Number.POSITIVE_INFINITY,
          }}
        />
      )}

      <span
        className={cn(
          "relative inline-flex items-center justify-center border",
          dimensions.artifact,
          inverse
            ? "border-current/50 bg-current/10"
            : "border-primary/20 bg-secondary shadow-sm",
        )}
      >
        <Compass
          className={cn(
            dimensions.icon,
            inverse ? "text-current" : "text-primary",
          )}
          strokeWidth={1.5}
        />
      </span>

      {!isSmall && (
        <span
          className={cn(
            "absolute top-0 right-0 inline-flex items-center justify-center",
            "rounded-full border border-border bg-card shadow-sm",
            dimensions.signature,
          )}
        >
          <img
            src={heritiaSignature}
            alt=""
            className={cn(
              "object-contain",
              dimensions.signatureImage,
            )}
          />
        </span>
      )}

      {!isSmall && (
        <span
          className={cn(
            "absolute top-0 left-1/2 size-1.5 -translate-x-1/2",
            "rounded-full bg-primary shadow-sm",
          )}
        />
      )}
    </span>
  );
}
