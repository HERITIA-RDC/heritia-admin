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
        title="Page Loader"
        description="Primary waiting state while a complete view loads."
      >
        <div className="overflow-hidden rounded-lg border bg-background">
          <Loader
            variant="page"
            label="Preparing the administration workspace"
            className="min-h-80"
          />
        </div>
      </PreviewFrame>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <PreviewFrame
          title="Section Loader"
          description="Local state for a card, list, or data panel."
        >
          <div className="rounded-lg border bg-background">
            <Loader
              variant="section"
              label="Loading data"
            />
          </div>
        </PreviewFrame>

        <PreviewFrame
          title="Compact states"
          description="Short waits without disrupting the layout."
        >
          <div
            className={cn(
              "flex min-h-44 flex-col items-start justify-center gap-6",
              "rounded-lg border bg-background p-5",
            )}
          >
            <Loader
              variant="inline"
              label="Syncing"
            />
            <Button
              loading
              loadingLabel="Saving..."
              className="min-w-44"
            >
              Save
            </Button>
          </div>
        </PreviewFrame>
      </div>

      {/* Les compositions couvrent les structures les plus fréquentes de l'Admin. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
        <PreviewFrame
          title="Card & Row Skeletons"
          description="Reusable blocks for responsive surfaces and tables."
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
          title="List Skeleton"
          description="Structured list with a configurable number of rows."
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
          title="Profile Skeleton"
          description="Identity and metadata for a profile being loaded."
        >
          <ProfileSkeleton />
        </PreviewFrame>

        <PreviewFrame
          title="Stats Skeleton"
          description="Dashboard summary indicators before data resolves."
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
