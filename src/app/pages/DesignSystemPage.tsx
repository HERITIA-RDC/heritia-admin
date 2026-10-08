import {
  zodResolver,
} from "@hookform/resolvers/zod";
import {
  Archive,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  CircleHelp,
  FileText,
  Landmark,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Layers3,
  Users,
} from "lucide-react";
import {
  useState,
  type ReactNode,
} from "react";
import {
  useForm,
} from "react-hook-form";
import {
  z,
} from "zod";

import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import {
  LoadingShowcase,
} from "@/app/components/loading-showcase";
import {
  AvatarDisplay,
} from "@/shared/components/data-display/avatar-display";
import {
  KeyValue,
} from "@/shared/components/data-display/key-value";
import {
  ProgressIndicator,
} from "@/shared/components/data-display/progress-indicator";
import {
  StatCard,
} from "@/shared/components/data-display/stat-card";
import {
  EmptyState,
  SearchEmptyState,
} from "@/shared/components/feedback/empty-state";
import {
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
} from "@/shared/components/feedback/notifications";
import {
  StatusBadge,
} from "@/shared/components/feedback/status-badge";
import {
  FormField,
} from "@/shared/components/forms/form-field";
import {
  Breadcrumb,
} from "@/shared/components/navigation/breadcrumb";
import {
  PageHeader,
} from "@/shared/components/navigation/page-header";
import {
  ConfirmDialog,
} from "@/shared/components/overlays/confirm-dialog";
import {
  Badge,
} from "@/shared/components/ui/badge";
import {
  Button,
} from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Checkbox,
} from "@/shared/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Input,
} from "@/shared/components/ui/input";
import {
  Label,
} from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Separator,
} from "@/shared/components/ui/separator";
import {
  Textarea,
} from "@/shared/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import {
  CONTENT_STATUSES,
} from "@/shared/constants/content-statuses";
import {
  cn,
} from "@/shared/utils/cn";

// Le schéma conserve la validation de la démonstration au même endroit
// que les champs présentés dans le catalogue.
const formSchema = z.object({
  title: z.string().min(3, "Saisissez au moins 3 caractères."),
  category: z.string().min(1, "Choisissez une catégorie."),
  summary: z
    .string()
    .max(180, "Limitez le résumé à 180 caractères.")
    .optional(),
});
type DemoForm = z.infer<typeof formSchema>;

// Uniformise le titre et la description de chaque famille de composants.
function Section({
  id,
  index,
  title,
  description,
  children,
}: {
  id: string;
  index: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="mt-0.5 text-xs font-semibold text-primary">
          {index}
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function DesignSystemPage() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DemoForm>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", category: "", summary: "" },
  });
  const onSubmit = (data: DemoForm) => {
    notifySuccess(
      "Formulaire valide",
      `« ${data.title} » est prêt à être enregistré.`,
    );
  };

  return (
    <TooltipProvider delayDuration={250}>
      <div className="min-h-screen">
        <div className="border-b bg-card">
          <div
            className={cn(
              "mx-auto flex max-w-[1440px] items-center justify-between",
              "px-4 py-3 sm:px-6 lg:px-10",
            )}
          >
            <div className="flex items-center gap-3">
              <img
                src={heritiaLogo}
                alt=""
                className="size-9 rounded-lg object-contain"
              />
              <div>
                <p className="text-sm font-semibold">HERITIA Admin</p>
                <p className="text-xs text-muted-foreground">
                  Catalogue d’interface · v0.1
                </p>
              </div>
            </div>
            <Badge variant="primary">En développement</Badge>
          </div>
        </div>
        <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <Breadcrumb
            items={[{ label: "Développement" }, { label: "Système de design" }]}
          />
          <div className="mt-6">
            <PageHeader
              eyebrow="Fondations visuelles"
              title="Système de design HERITIA Admin"
              description={
                "Un catalogue fonctionnel pour valider l’identité, " +
                "les composants et les comportements partagés avant " +
                "la création des dashboards."
              }
              actions={
                <>
                  <Button variant="outline">
                    <BookOpen />
                    Documentation
                  </Button>
                  <Button>
                    <Plus />
                    Nouvel élément
                  </Button>
                </>
              }
            />
          </div>
          <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_240px]">
            <div className="min-w-0 space-y-14">
              <Section
                id="brand"
                index="01"
                title="Marque, couleurs & typographie"
                description={
                  "Une base claire, professionnelle et enracinée " +
                  "dans la palette naturelle de HERITIA."
                }
              >
                <div className="grid gap-4 lg:grid-cols-[1.1fr_1.9fr]">
                  <Card className="overflow-hidden">
                    <CardContent
                      className={cn(
                        "flex min-h-52 items-center justify-center p-8",
                        "bg-[radial-gradient(circle_at_top,#e2f2e6,transparent_68%)]",
                      )}
                    >
                      <div className="text-center">
                        <img
                          src={heritiaLogo}
                          alt="Symbole HERITIA"
                          className="mx-auto size-20 object-contain"
                        />
                        <p className="mt-4 text-lg font-semibold tracking-tight">
                          HERITIA Admin
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Mémoire · patrimoine · transmission
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
                      {[
                        ["Profondeur", "bg-navy", "#0B3C5D"],
                        ["Nuit", "bg-midnight", "#191970"],
                        ["Royal", "bg-royal", "#1E3A8A"],
                        ["Acier", "bg-steel", "#4682B4"],
                        ["Ardoise", "bg-slate-blue", "#4A6FA5"],
                        ["Surface", "bg-background", "#F7F9FC"],
                      ].map(([name, color, hex]) => (
                        <div key={name} className="rounded-lg border p-2">
                          <div className={`h-14 rounded-md border ${color}`} />
                          <p className="mt-2 text-xs font-semibold">{name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {hex}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
                <Card className="mt-4">
                  <CardContent className="grid gap-6 p-6 md:grid-cols-3">
                    <div>
                      <p className="text-xs font-bold tracking-widest text-primary uppercase">
                        Titre d’interface
                      </p>
                      <p className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
                        Geist, nette et lisible.
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Texte fonctionnel</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        La hiérarchie reste claire même lorsque l’information
                        devient dense.
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em]">
                        Libellé technique
                      </p>
                      <p className="mt-2 font-mono text-sm text-muted-foreground">
                        articles.publish
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="buttons"
                index="02"
                title="Boutons"
                description="Six niveaux d’action, quatre tailles et des états prévisibles."
              >
                <Card>
                  <CardContent className="space-y-6 p-5">
                    <div className="flex flex-wrap gap-3">
                      <Button>Principal</Button>
                      <Button variant="secondary">Secondaire</Button>
                      <Button variant="outline">Contour</Button>
                      <Button variant="ghost">Fantôme</Button>
                      <Button variant="destructive">Supprimer</Button>
                      <Button variant="link">En savoir plus</Button>
                    </div>
                    <Separator />
                    <div className="flex flex-wrap items-center gap-3">
                      <Button size="sm">Petit</Button>
                      <Button size="md">Moyen</Button>
                      <Button size="lg">Grand</Button>
                      <Button size="icon" aria-label="Ajouter">
                        <Plus />
                      </Button>
                      <Button disabled>Désactivé</Button>
                      <Button
                        loading
                        className="px-6"
                      >
                        Traitement
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="forms"
                index="03"
                title="Champs & formulaire"
                description="Labels visibles, erreurs compréhensibles et validation accessible."
              >
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>États des champs</CardTitle>
                      <CardDescription>
                        Entrées génériques, sans logique métier.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <FormField
                        id="default-input"
                        label="Nom du contenu"
                        hint="Un titre clair et descriptif."
                      >
                        <Input
                          id="default-input"
                          placeholder="Ex. Royaume Kongo"
                        />
                      </FormField>
                      <FormField id="success-input" label="Référence validée">
                        <Input
                          id="success-input"
                          defaultValue="HRT-2026-014"
                          className="border-success"
                        />
                      </FormField>
                      <FormField
                        id="error-input"
                        label="Champ en erreur"
                        error="Cette valeur doit être corrigée."
                      >
                        <Input
                          id="error-input"
                          defaultValue="?"
                          aria-invalid="true"
                          aria-describedby="error-input-error"
                        />
                      </FormField>
                      <div className="relative">
                        <Search
                          className={cn(
                            "absolute top-1/2 left-3 size-4 -translate-y-1/2",
                            "text-muted-foreground",
                          )}
                        />
                        <Input
                          aria-label="Rechercher"
                          className="pl-9"
                          placeholder="Rechercher dans HERITIA…"
                        />
                      </div>
                      <Textarea
                        aria-label="Description"
                        placeholder="Description complémentaire…"
                      />
                      <div className="flex items-center gap-2">
                        <Checkbox id="terms" />
                        <Label htmlFor="terms">
                          Confirmer l’exactitude des informations
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Formulaire de démonstration</CardTitle>
                      <CardDescription>
                        React Hook Form, Zod et notification Sonner.
                      </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit(onSubmit)}>
                      <CardContent className="space-y-5">
                        <FormField
                          id="demo-title"
                          label="Titre"
                          error={errors.title?.message}
                        >
                          <Input
                            id="demo-title"
                            placeholder="Titre de la contribution"
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={
                              errors.title ? "demo-title-error" : undefined
                            }
                            {...register("title")}
                          />
                        </FormField>
                        <FormField
                          id="demo-category"
                          label="Catégorie"
                          error={errors.category?.message}
                        >
                          <Select
                            onValueChange={(value) =>
                              setValue("category", value, {
                                shouldValidate: true,
                              })
                            }
                          >
                            <SelectTrigger
                              id="demo-category"
                              aria-invalid={Boolean(errors.category)}
                            >
                              <SelectValue placeholder="Sélectionner…" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="history">Histoire</SelectItem>
                              <SelectItem value="heritage">
                                Patrimoine
                              </SelectItem>
                              <SelectItem value="nature">Nature</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormField>
                        <FormField
                          id="demo-summary"
                          label="Résumé"
                          error={errors.summary?.message}
                        >
                          <Textarea
                            id="demo-summary"
                            placeholder="Résumé facultatif"
                            {...register("summary")}
                          />
                        </FormField>
                      </CardContent>
                      <CardFooter>
                        <Button type="submit" loading={isSubmitting}>
                          Valider le formulaire
                        </Button>
                      </CardFooter>
                    </form>
                  </Card>
                </div>
              </Section>
              <Section
                id="cards"
                index="04"
                title="Cartes et affichage de données"
                description={
                  "Des surfaces compactes, structurées et adaptées " +
                  "aux outils professionnels."
                }
              >
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    label="Contributions"
                    value="1 248"
                    detail="+8,4 % ce mois"
                    trend="up"
                    icon={FileText}
                  />
                  <StatCard
                    label="Institutions"
                    value="84"
                    detail="+3 vérifiées"
                    trend="up"
                    icon={Building2}
                  />
                  <Card
                    className={cn(
                      "transition hover:-translate-y-0.5",
                      "hover:border-primary/30 hover:bg-accent/30",
                    )}
                  >
                    <CardHeader>
                      <CardTitle>Carte interactive</CardTitle>
                      <CardDescription>
                        Un léger retour visuel au survol.
                      </CardDescription>
                    </CardHeader>
                    <CardFooter>
                      <Button variant="link">Ouvrir le détail</Button>
                    </CardFooter>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Informations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl>
                        <KeyValue label="Espace de travail" value="museum:kinshasa" />
                        <KeyValue
                          label="Accès"
                          value={<StatusBadge status="verified" />}
                        />
                      </dl>
                    </CardContent>
                  </Card>
                </div>
                <Card className="mt-4">
                  <CardContent className="grid gap-5 p-5 md:grid-cols-3">
                    <AvatarDisplay
                      name="Marie Kabeya"
                      subtitle="Historienne · Profil vérifié"
                    />
                    <ProgressIndicator
                      value={72}
                      label="Complétude du profil"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">Vue</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCompactView(!compactView)}
                      >
                        {compactView ? "Confortable" : "Compacte"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="status"
                index="05"
                title="Badges & statuts"
                description="Les états reprennent fidèlement les circuits de validation documentés."
              >
                <Card>
                  <CardContent className="flex flex-wrap gap-2 p-5">
                    {CONTENT_STATUSES.map((status) => (
                      <StatusBadge key={status} status={status} />
                    ))}
                    <Badge variant="info">Information</Badge>
                    <Badge variant="warning">Attention</Badge>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="feedback"
                index="06"
                title="Chargement"
                description={
                  "Une même signature visuelle, adaptée aux pages, " +
                  "sections, actions et structures de données."
                }
              >
                <LoadingShowcase />
              </Section>
              <Section
                id="empty"
                index="07"
                title="États vides"
                description="Un langage neutre, orienté action et sans logique métier interne."
              >
                <div className="grid gap-4 lg:grid-cols-2">
                  <EmptyState
                    title="Aucun contenu disponible"
                    description="Les contributions ajoutées à cet espace apparaîtront ici."
                    action={
                      <Button>
                        <Plus />
                        Ajouter un contenu
                      </Button>
                    }
                    secondaryAction={
                      <Button variant="outline">Consulter le guide</Button>
                    }
                  />
                  <SearchEmptyState />
                  <EmptyState
                    icon={Bell}
                    title="Aucune notification"
                    description="Vous êtes à jour."
                    compact
                  />
                  <EmptyState
                    icon={Archive}
                    title="Aucune donnée pour le moment"
                    description="Cet espace sera alimenté prochainement."
                    compact
                  />
                </div>
              </Section>
              <Section
                id="overlays"
                index="08"
                title="Fenêtres, menus et infobulles"
                description={
                  "Des panneaux superposés sobres, accessibles au clavier et " +
                  "réservés aux actions utiles."
                }
              >
                <Card>
                  <CardContent className="flex flex-wrap gap-3 p-5">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline">Ouvrir une fenêtre</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Publier le contenu ?</DialogTitle>
                          <DialogDescription>
                            Cette action rendra le contenu visible selon les
                            permissions et le workflow de publication.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button variant="outline">Annuler</Button>
                          <Button
                            onClick={() => notifySuccess("Contenu publié")}
                          >
                            Publier
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="destructive"
                      onClick={() => setConfirmOpen(true)}
                    >
                      Supprimer définitivement
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                          Actions <ChevronDown />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuLabel>Options</DropdownMenuLabel>
                        <DropdownMenuItem>
                          <FileText />
                          Modifier
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Archive />
                          Archiver
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem checked>
                          Recevoir les alertes
                        </DropdownMenuCheckboxItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Aide">
                          <CircleHelp />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        Consulter l’aide contextuelle
                      </TooltipContent>
                    </Tooltip>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Plus d’actions"
                        >
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>
                          <Settings2 />
                          Paramètres
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="toasts"
                index="09"
                title="Notifications"
                description="Sonner fournit un seul système cohérent pour les retours temporaires."
              >
                <Card>
                  <CardContent className="flex flex-wrap gap-3 p-5">
                    <Button
                      variant="outline"
                      onClick={() =>
                        notifySuccess("Modifications enregistrées")
                      }
                    >
                      Succès
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        notifyError(
                          "Échec de l’enregistrement",
                          "Vérifiez votre connexion puis réessayez.",
                        )
                      }
                    >
                      Erreur
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => notifyWarning("Vérification requise")}
                    >
                      Attention
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() =>
                        notifyInfo("Nouvelle information disponible")
                      }
                    >
                      Information
                    </Button>
                  </CardContent>
                </Card>
              </Section>
              <Section
                id="navigation"
                index="10"
                title="Navigation et composition"
                description={
                  "Des repères génériques sans préfigurer les barres latérales " +
                  "finales des portails."
                }
              >
                <Card>
                  <CardContent className="space-y-5 p-5">
                    <Breadcrumb
                      items={[
                        { label: "Musée", href: "/" },
                        { label: "Collections", href: "/" },
                        { label: "Objet 184" },
                      ]}
                    />
                    <Separator />
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        [Landmark, "Patrimoine"],
                        [Users, "Utilisateurs"],
                        [ShieldCheck, "Vérifications"],
                        [Layers3, "Contributions"],
                      ].map(([Icon, label]) => {
                        const ItemIcon = Icon as typeof Landmark;
                        return (
                          <button
                            key={label as string}
                            className={cn(
                              "flex items-center gap-3 rounded-lg border",
                              "bg-card p-3 text-left text-sm font-medium",
                              "transition hover:border-primary/30 hover:bg-secondary/40",
                              "focus-visible:outline-none focus-visible:ring-3",
                              "focus-visible:ring-primary/15",
                            )}
                          >
                            <span
                              className={cn(
                                "grid size-9 place-items-center rounded-lg",
                                "bg-secondary text-primary",
                              )}
                            >
                              <ItemIcon className="size-4" />
                            </span>
                            {label as string}
                          </button>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </Section>
            </div>
            <aside className="hidden xl:block">
              <div className="sticky top-6 rounded-xl border bg-card p-4">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  Sections
                </p>
                <nav className="mt-3 space-y-1 text-sm">
                  {[
                    ["brand", "Marque"],
                    ["buttons", "Boutons"],
                    ["forms", "Formulaires"],
                    ["cards", "Cartes"],
                    ["status", "Statuts"],
                    ["feedback", "Retours"],
                    ["empty", "États vides"],
                    ["overlays", "Surcouches"],
                    ["toasts", "Notifications"],
                    ["navigation", "Navigation"],
                  ].map(([href, label]) => (
                    <a
                      key={href}
                      href={`#${href}`}
                      className={cn(
                        "block rounded-md px-2 py-1.5 text-muted-foreground",
                        "hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {label}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          </div>
        </main>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Supprimer définitivement ?"
          description={
            "Cette action critique ne pourra pas être annulée. " +
            "Une confirmation explicite est nécessaire."
          }
          confirmLabel="Supprimer"
          variant="destructive"
          onConfirm={() => {
            notifySuccess("Élément supprimé");
          }}
        />
      </div>
    </TooltipProvider>
  );
}
