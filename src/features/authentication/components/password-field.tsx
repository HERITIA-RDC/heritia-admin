import { CheckCircle2, Circle, Eye, EyeOff } from "lucide-react";
import { useMemo, useState } from "react";
import {
  evaluatePassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/features/authentication/password-policy";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: "current-password" | "new-password";
  showStrength?: boolean;
  showRules?: boolean;
  error?: string;
}

const strengthColor = {
  EMPTY: "bg-muted",
  WEAK: "bg-destructive",
  FAIR: "bg-warning",
  GOOD: "bg-primary/70",
  STRONG: "bg-success",
} as const;

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete = "new-password",
  showStrength = true,
  showRules = true,
  error,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const result = useMemo(() => evaluatePassword(value), [value]);
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          minLength={PASSWORD_MIN_LENGTH}
          maxLength={PASSWORD_MAX_LENGTH}
          autoComplete={autoComplete}
          aria-describedby={`${descriptionId}${error ? ` ${errorId}` : ""}`}
          aria-invalid={Boolean(error)}
          className="pr-11"
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible
            ? <EyeOff className="size-4" aria-hidden="true" />
            : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>

      {showStrength && value ? (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Robustesse</span>
            <span className="font-semibold">{result.label}</span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Robustesse du mot de passe"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.percentage}
          >
            <span
              className={`block h-full rounded-full transition-[width] ${strengthColor[result.level]}`}
              style={{ width: `${result.percentage}%` }}
            />
          </div>
        </div>
      ) : null}

      {showRules ? (
        <div id={descriptionId} className="space-y-2 rounded-lg border bg-muted/25 p-3">
          <p className="text-xs leading-5 text-muted-foreground">
            Utilisez au moins {PASSWORD_MIN_LENGTH} caractères. Les phrases de
            passe et les caractères spéciaux sont autorisés, sans combinaison
            arbitraire imposée.
          </p>
          {value ? (
            <ul className="grid gap-1 text-xs sm:grid-cols-2">
              <PolicyCheck
                valid={result.checks.minimumLength}
                label={`${PASSWORD_MIN_LENGTH} caractères minimum`}
              />
              <PolicyCheck
                valid={result.checks.notCommon}
                label="Pas un mot de passe courant"
              />
            </ul>
          ) : null}
        </div>
      ) : (
        <span id={descriptionId} className="sr-only">
          {PASSWORD_MIN_LENGTH} caractères minimum.
        </span>
      )}

      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function PolicyCheck({ valid, label }: { valid: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2 text-muted-foreground">
      {valid
        ? <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        : <Circle className="size-3.5" aria-hidden="true" />}
      <span>{label}</span>
    </li>
  );
}

