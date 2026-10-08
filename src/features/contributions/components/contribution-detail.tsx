import {
  ExternalLink as ExternalLinkIcon,
  FileAudio,
  FileImage,
  FileText,
  Film,
} from "lucide-react";
import type { Contribution, MediaItem } from "@/features/contributions/types";
import { WorkflowBadge } from "@/features/contributions/components/workflow-badge";
import { WorkflowTimeline } from "@/features/contributions/components/workflow-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { formatDate, formatDateTime } from "@/shared/utils/date";

const mediaIcons = {
  IMAGE: FileImage,
  DOCUMENT: FileText,
  PDF: FileText,
  VIDEO: Film,
  AUDIO: FileAudio,
} as const;

function Metadata({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value || "Non renseigné"}</dd>
    </div>
  );
}

function MediaRow({ media }: { media: MediaItem }) {
  const Icon = mediaIcons[media.type];
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{media.name}</p>
        <p className="text-xs text-muted-foreground">
          {media.mimeType} · {(media.size / 1024).toFixed(0)} Ko · métadonnées
        </p>
      </div>
    </div>
  );
}

export function ContributionDetail({ contribution }: { contribution: Contribution }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <WorkflowBadge status={contribution.status} />
        <span className="text-xs text-muted-foreground">
          {contribution.type.replaceAll("_", " ")}
        </span>
      </div>

      <Card>
        <CardHeader><CardTitle>Contenu</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Résumé</p>
            <p className="mt-1 text-sm leading-6">{contribution.shortDescription}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Description complète</p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-7">{contribution.fullDescription}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Métadonnées</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Metadata label="Contributeur" value={contribution.contributorName} />
            <Metadata label="Institution" value={contribution.institution} />
            <Metadata label="Espace" value={contribution.workspaceName} />
            <Metadata label="Catégorie" value={contribution.category} />
            <Metadata label="Sous-catégorie" value={contribution.subcategory} />
            <Metadata label="Localisation" value={contribution.location} />
            <Metadata label="Période" value={contribution.period} />
            <Metadata label="Date du contenu" value={formatDate(contribution.contentDate)} />
            <Metadata label="Dernière modification" value={formatDateTime(contribution.updatedAt)} />
            <Metadata label="Examinateur" value={contribution.reviewer ?? "Non assigné"} />
            <Metadata label="Priorité" value={contribution.priority} />
            <Metadata label="Tags" value={contribution.tags.join(", ")} />
          </dl>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-secondary/20">
        <CardHeader><CardTitle>Provenance et responsabilité</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Metadata label="Type de source" value={contribution.provenance.sourceType} />
            <Metadata label="Source déclarée" value={contribution.provenance.sourceName} />
            <Metadata label="Auteur" value={contribution.provenance.authorName} />
            <Metadata label="Créé par" value={contribution.provenance.createdByName} />
            <Metadata label="Soumis par" value={contribution.provenance.submittedByName ?? "Pas encore soumis"} />
            <Metadata label="Espace source" value={contribution.provenance.workspaceName} />
            {contribution.centralValidation ? (
              <Metadata
                label="Validation centrale"
                value={`${contribution.centralValidation.validatedByName} · ${formatDateTime(contribution.centralValidation.validatedAt)}`}
              />
            ) : null}
            {contribution.officialPublication ? (
              <>
                <Metadata
                  label="Publication officielle"
                  value={contribution.officialPublication.publisherName}
                />
                <Metadata
                  label="Publié par"
                  value={`${contribution.officialPublication.publishedByName} · ${formatDateTime(contribution.officialPublication.publishedAt)}`}
                />
              </>
            ) : null}
          </dl>
          <p className="mt-4 rounded-xl border border-primary/15 bg-card p-4 text-sm leading-6">
            La source d’origine reste {contribution.provenance.sourceName}. HERITIA valide et publie officiellement sans remplacer la provenance du contenu.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sources et références</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-semibold">Sources</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                {contribution.sources.map((source) => <li key={source}>{source}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-semibold">Références</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                {contribution.references.map((reference) => <li key={reference}>{reference}</li>)}
              </ul>
            </div>
            {contribution.links.map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary underline-offset-4 hover:underline">
                <ExternalLinkIcon className="size-4" /> {link.label}
              </a>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Médias et documents</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {contribution.media.length ? contribution.media.map((media) => (
              <MediaRow key={media.id} media={media} />
            )) : <p className="text-sm text-muted-foreground">Aucun média joint.</p>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Notes internes</CardTitle></CardHeader>
        <CardContent>
          <p className="rounded-xl border border-warning/20 bg-warning/5 p-4 text-sm leading-6">
            {contribution.internalNotes || "Aucune note interne."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Historique du circuit de validation</CardTitle></CardHeader>
        <CardContent><WorkflowTimeline events={contribution.history} /></CardContent>
      </Card>
    </div>
  );
}
