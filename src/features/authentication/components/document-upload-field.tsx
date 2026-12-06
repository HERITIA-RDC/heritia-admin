import {
  Eye,
  FileCheck2,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useEffect, useId, useMemo } from "react";
import {
  DOCUMENT_ACCEPT,
  DOCUMENT_ACCEPTED_FORMATS,
  DOCUMENT_MAX_SIZE_MB,
  type DocumentRequirement,
} from "@/features/authentication/document-requirements";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

interface DocumentUploadFieldProps {
  requirement: DocumentRequirement;
  file?: File;
  error?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function DocumentUploadField({
  requirement,
  file,
  error,
  onSelect,
  onRemove,
}: DocumentUploadFieldProps) {
  const generatedId = useId();
  const inputId = `document-${requirement.id}-${generatedId}`;
  const previewUrl = useMemo(
    () => file ? URL.createObjectURL(file) : "",
    [file],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <article
      className={`rounded-xl border p-4 ${error ? "border-destructive/45 bg-destructive/5" : "bg-card"}`}
      aria-labelledby={`${inputId}-title`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`${inputId}-title`} className="text-sm font-semibold">
              {requirement.name}
            </h3>
            <Badge variant={requirement.required ? "destructive" : "neutral"}>
              {requirement.required ? "Obligatoire" : "Facultatif"}
            </Badge>
          </div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {requirement.description}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {DOCUMENT_ACCEPTED_FORMATS} — {DOCUMENT_MAX_SIZE_MB} Mo maximum
          </p>
        </div>
      </div>

      {file ? (
        <div className="mt-4 overflow-hidden rounded-xl border bg-muted/20">
          {file.type.startsWith("image/") && previewUrl ? (
            <img
              src={previewUrl}
              alt={`Aperçu de ${file.name}`}
              className="max-h-48 w-full object-contain bg-background"
            />
          ) : (
            <div className="flex items-center justify-center gap-3 bg-background px-4 py-8">
              <FileText className="size-8 text-primary" aria-hidden="true" />
              <span className="text-sm font-medium">Aperçu PDF disponible</span>
            </div>
          )}
          <div className="flex flex-col gap-3 border-t p-3 sm:flex-row sm:items-center">
            <FileCheck2 className="size-5 shrink-0 text-success" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{file.name}</span>
              <span className="text-xs text-muted-foreground">
                {formatFileSize(file.size)} — Prêt à être transmis
              </span>
            </span>
            <div className="flex flex-wrap gap-2">
              {previewUrl ? (
                <Button type="button" variant="outline" size="sm" asChild>
                  <a href={previewUrl} target="_blank" rel="noreferrer">
                    <Eye /> Aperçu
                  </a>
                </Button>
              ) : null}
              <Button type="button" variant="outline" size="sm" asChild>
                <label htmlFor={inputId} className="cursor-pointer">
                  <RefreshCw /> Remplacer
                </label>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={onRemove}
              >
                <Trash2 /> Supprimer
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="mt-4 flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-primary/35 bg-secondary/25 px-5 py-6 text-center transition-colors hover:bg-secondary/45 focus-within:ring-2 focus-within:ring-ring"
        >
          <UploadCloud className="size-6 text-primary" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold">Sélectionner ce document</span>
          <span className="mt-1 text-xs text-muted-foreground">
            Un seul fichier pour cette pièce
          </span>
        </label>
      )}

      <input
        id={inputId}
        type="file"
        className="sr-only"
        accept={DOCUMENT_ACCEPT}
        aria-required={requirement.required}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (selected) onSelect(selected);
          event.target.value = "";
        }}
      />

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </article>
  );
}

function formatFileSize(size: number): string {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} Ko`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} Mo`;
}

