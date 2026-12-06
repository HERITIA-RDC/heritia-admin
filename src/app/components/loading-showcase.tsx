import type {
  ReactNode,
} from "react";

import {
  Loader,
} from "@/shared/components/feedback/loader";
import {
  CardSkeleton,
  ListSkeleton,
  ProfileSkeleton,
  SkeletonRow,
  StatsSkeleton,
} from "@/shared/components/feedback/skeleton";
import {
  Button,
} from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  cn,
} from "@/shared/utils/cn";

interface PreviewFrameProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function LoadingShowcase() {
  return (
    <div className="space-y-4">
      {/* Le cadre fixe rend la hauteur occupée par un chargement de page visible. */}
      <PreviewFrame
        title="Chargement de page"
        description="État d’attente principal pendant le chargement d’une vue complète."
      >
        <div className="overflow-hidden rounded-lg border bg-background">
          <Loader
            variant="page"
            label="Préparation de l’espace d’administration"
            className="min-h-80"
          />
        </div>
      </PreviewFrame>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <PreviewFrame
          title="Chargement de section"
          description="État local pour une carte, une liste ou un panneau de données."
        >
          <div className="rounded-lg border bg-background">
            <Loader
              variant="section"
              label="Chargement des données"
            />
          </div>
        </PreviewFrame>

        <PreviewFrame
          title="États compacts"
          description="Attentes courtes sans perturber la mise en page."
        >
          <div
            className={cn(
              "flex min-h-44 flex-col items-start justify-center gap-6",
              "rounded-lg border bg-background p-5",
            )}
          >
            <Loader
              variant="inline"
              label="Synchronisation"
            />
            <Button
              loading
              loadingLabel="Enregistrement…"
              className="min-w-44"
            >
              Enregistrer
            </Button>
          </div>
        </PreviewFrame>
      </div>

      {/* Les compositions couvrent les structures les plus fréquentes de l'Admin. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
        <PreviewFrame
          title="Squelettes de cartes et de lignes"
          description="Blocs réutilisables pour les surfaces adaptatives et les tableaux."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <CardSkeleton />
            <div className="space-y-3">
              <SkeletonRow />
              <SkeletonRow compact />
            </div>
          </div>
        </PreviewFrame>

        <PreviewFrame
          title="Squelette de liste"
          description="Liste structurée avec un nombre de lignes configurable."
        >
          <ListSkeleton rows={3} />
        </PreviewFrame>
      </div>

      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-4",
          "xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
        )}
      >
        <PreviewFrame
          title="Squelette de profil"
          description="Identité et métadonnées d’un profil en cours de chargement."
        >
          <ProfileSkeleton />
        </PreviewFrame>

        <PreviewFrame
          title="Squelette de statistiques"
          description="Indicateurs de synthèse avant la réception des données."
        >
          <StatsSkeleton />
        </PreviewFrame>
      </div>
    </div>
  );
}

function PreviewFrame({
  title,
  description,
  children,
}: PreviewFrameProps) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-5 pt-2">
        {children}
      </CardContent>
    </Card>
  );
}
