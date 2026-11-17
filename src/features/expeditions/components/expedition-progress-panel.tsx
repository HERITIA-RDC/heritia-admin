import { Award, CalendarRange, Check, FileText, Images, MapPinned, ShieldCheck, type LucideIcon } from "lucide-react";

export interface ExpeditionProgressSection {
  id: string;
  label: string;
  completed: number;
  total: number;
  optional?: boolean;
}

const sectionIcons: Readonly<Record<string, LucideIcon>> = {
  "exp-info": FileText,
  "exp-covers": Images,
  "exp-calendar": CalendarRange,
  "exp-prerequisites": ShieldCheck,
  "exp-journey": MapPinned,
  "exp-rewards": Award,
};

export function ExpeditionProgressPanel({ sections, active, onSelect }: {
  sections: readonly ExpeditionProgressSection[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const required = sections.filter((section) => !section.optional);
  const completed = required.reduce((sum, section) => sum + section.completed, 0);
  const total = required.reduce((sum, section) => sum + section.total, 0);
  const percentage = total ? Math.round((completed / total) * 100) : 0;

  return <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start" aria-label="Progression du formulaire d’expédition">
    <div className="rounded-xl border bg-card p-3 shadow-sm">
      <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sections</p>
      <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Sections du formulaire">
        {sections.map((section) => {
          const done = !section.optional && section.total > 0 && section.completed === section.total;
          const current = active === section.id;
          const Icon = sectionIcons[section.id] ?? FileText;
          return <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={current ? "step" : undefined}
            onClick={() => onSelect(section.id)}
            className={`inline-flex min-w-max items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:min-w-0 ${current ? "bg-secondary text-primary" : "text-foreground hover:bg-muted"}`}
          >
            <span className="relative shrink-0">
              <Icon className={`size-4 ${current || done ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
              {done ? <span className="absolute -right-1.5 -bottom-1.5 grid size-3.5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-2.5" aria-hidden="true" /></span> : null}
            </span>
            <span className="truncate">{section.label}</span>
          </a>;
        })}
      </nav>
    </div>

    <div className="mt-3 rounded-xl border bg-muted/30 p-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Progression du brouillon</p>
          <p className="mt-1 text-xs text-muted-foreground">{completed} sur {total} éléments essentiels</p>
        </div>
        <span className="text-lg font-semibold text-primary" aria-label={`${percentage} % du formulaire complété`}>{percentage}%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={total || 1} aria-label="Champs essentiels complétés">
        <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${percentage}%` }} />
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">Vous pouvez revenir à chaque section avant d’enregistrer le brouillon.</p>
    </div>
  </aside>;
}
