import {
  cva,
  type VariantProps,
} from "class-variance-authority";
import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import {
  Slot,
} from "radix-ui";

import {
  Loader,
} from "@/shared/components/feedback/loader";
import {
  cn,
} from "@/shared/utils/cn";

// Les variantes visuelles restent centralisées afin que l'état de chargement
// hérite exactement des mêmes dimensions et couleurs que le bouton initial.
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-2",
    "rounded-[10px] font-medium",
    "transition-[background,color,border-color,box-shadow,transform] duration-150",
    "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
    "disabled:pointer-events-none disabled:opacity-45 active:translate-y-px",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-sm hover:bg-[#036b4e]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[#dcebdd]",
        outline: [
          "border border-border bg-card text-foreground shadow-sm",
          "hover:border-primary/30 hover:bg-secondary/65",
        ],
        ghost: "text-foreground hover:bg-muted",
        destructive: "bg-destructive text-white shadow-sm hover:bg-[#961d14]",
        link: "h-auto rounded-none p-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingLabel?: ReactNode;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  loadingLabel,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";

  if (asChild) {
    // Le mode asChild délègue entièrement le rendu à l'élément enfant.
    return (
      <Component
        className={cn(
          buttonVariants({
            variant,
            size,
          }),
          className,
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      className={cn(
        buttonVariants({
          variant,
          size,
        }),
        loading && "disabled:opacity-100",
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {/*
        Le contenu d'origine conserve les dimensions du bouton pendant
        l'attente afin d'éviter un déplacement visuel.
      */}
      <span
        className={cn(
          "inline-flex items-center justify-center gap-2",
          loading && "invisible",
        )}
      >
        {children}
      </span>

      {loading && (
        <span className="absolute inset-0 inline-flex items-center justify-center gap-2 px-3">
          <Loader
            variant="button"
            label="Action en cours"
          />
          {loadingLabel ?? children}
        </span>
      )}
    </Component>
  );
}
