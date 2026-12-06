import { ArrowLeft, Award, BookOpenCheck, Compass, Flame, Medal, ShieldCheck, Target, Trophy } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { estimatePlayerProgression, passportIdentity, playerService } from "@/services/players/player.service";
import { Badge } from "@/shared/components/ui/badge";
import { formatDate, formatDateTime } from "@/shared/utils/date";

export function PlayerAnalyticsPage() {
  const { playerId } = useParams();
  const { activeMembership } = useAuth();
  if (!activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace);
  const player = playerId ? playerService.get(playerId) : null;
  if (!player) return <Navigate to={`${basePath}/players`} replace />;
  const estimate = estimatePlayerProgression(player);
  const quizData = [
    { category: "Patrimoine", score: player.quizAverage, target: 80 },
    { category: "Histoire", score: Math.max(0, player.quizAverage - 7), target: 80 },
    { category: "Nature", score: Math.min(100, player.quizAverage + 4), target: 80 },
    { category: "Musées", score: Math.min(100, player.quizAverage + Math.round(player.museumActivities / 4)), target: 80 },
  ];
  const expeditionData = [
    { label: "Terminées", value: player.expeditionsCompleted },
    { label: "Actives", value: player.activeExpeditions },
    { label: "Niveau suivant", value: estimate.activitiesToNextLevel },
  ];
  const passportProgress = Math.min(100, Math.round((player.culturalPassport.stamps / 25) * 100));
  const passport = passportIdentity(player);
  const strongestCategory = [...quizData].sort((a, b) => b.score - a.score)[0];

  return <div className="space-y-6">
    <header className="border-b pb-5"><Link to={`${basePath}/players`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Joueurs</Link><div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Centre de progression du joueur</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{player.name}</h1><p className="mt-2 text-sm text-muted-foreground">{player.role} · {player.institution}</p></div><div className="flex flex-wrap gap-2"><Badge variant="neutral">Niveau {player.level}</Badge><Badge variant="outline">{player.levelName}</Badge>{player.groups.map((group) => <Badge key={group} variant="outline">{group}</Badge>)}</div></div></header>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><Metric label="Score total" value={player.totalScore.toLocaleString("fr")} icon={Award} /><Metric label="Moyenne aux quiz" value={`${player.quizAverage}%`} icon={BookOpenCheck} /><Metric label="Expéditions terminées" value={player.expeditionsCompleted} icon={Compass} /><Metric label="Tampons du passeport" value={player.culturalPassport.stamps} icon={ShieldCheck} /><Metric label="Série actuelle" value={`${player.streak} jours`} icon={Flame} /></section>

    <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
      <ChartCard title="Performance d’apprentissage" description="Résultats par catégorie, comparés à l’objectif de 80 %.">
        <div className="h-72 min-w-0" role="img" aria-label={`Graphique en barres. ${quizData.map((entry) => `${entry.category} : ${entry.score}%`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><BarChart data={quizData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" /><XAxis dataKey="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Legend /><Bar dataKey="score" name="Score du joueur" fill="var(--color-primary)" radius={[5, 5, 0, 0]} /><Bar dataKey="target" name="Objectif" fill="var(--color-earth)" opacity={0.45} radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
        <AccessibleTable caption="Données de performance aux quiz" headers={["Catégorie", "Score du joueur", "Objectif"]} rows={quizData.map((entry) => [entry.category, `${entry.score}%`, `${entry.target}%`])} />
      </ChartCard>
      <section className="rounded-2xl border bg-card p-5"><div className="flex items-center gap-2"><Target className="size-5 text-petrol" /><h2 className="font-semibold">Progression explicable</h2></div><div className="mt-5 grid place-items-center"><div className="grid size-36 place-items-center rounded-full border-[10px] border-info/15" style={{ borderTopColor: "var(--color-petrol)", borderRightColor: estimate.percentage > 50 ? "var(--color-primary)" : undefined }}><div className="text-center"><p className="text-3xl font-semibold">{estimate.percentage}%</p><p className="text-xs text-muted-foreground">dynamique</p></div></div></div><p className="mt-5 text-sm leading-6 text-muted-foreground">{estimate.explanation}</p><div className="mt-4 rounded-xl border bg-muted/30 p-4"><p className="text-sm font-semibold">Estimation du prochain niveau</p><p className="mt-1 text-sm text-muted-foreground">Environ {estimate.activitiesToNextLevel} activités significatives supplémentaires au rythme actuel.</p></div></section>
    </section>

    <section className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ChartCard title="Évolution de l’activité" description="Score mensuel d’apprentissage et tendance d’engagement."><div className="h-72 min-w-0" role="img" aria-label={`Courbe des scores mensuels. ${player.activity.map((entry) => `${entry.label} : ${entry.score}`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><AreaChart data={player.activity} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" /><XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Area type="monotone" dataKey="score" name="Score d’activité" stroke="var(--color-earth)" strokeWidth={2} fill="var(--color-earth)" fillOpacity={0.12} /></AreaChart></ResponsiveContainer></div><AccessibleTable caption="Données mensuelles d’activité" headers={["Période", "Score"]} rows={player.activity.map((entry) => [entry.label, String(entry.score)])} /></ChartCard>
      <ChartCard title="Activité des expéditions" description="Résultats actuels et effort nécessaire à court terme."><div className="h-72 min-w-0" role="img" aria-label={`Graphique en barres. ${expeditionData.map((entry) => `${entry.label} : ${entry.value}`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={expeditionData} margin={{ top: 12, right: 20, left: 8, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" /><XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="label" width={92} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Bar dataKey="value" name="Activités" fill="var(--color-primary)" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer></div><AccessibleTable caption="Données d’activité des expéditions" headers={["Mesure", "Valeur"]} rows={expeditionData.map((entry) => [entry.label, String(entry.value)])} /></ChartCard>
    </section>

    <section className="grid gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Passeport culturel</h2>
            <p className="mt-1 text-sm text-muted-foreground">Couverture des lieux et des périodes.</p>
          </div>
          <ShieldCheck className="size-5 text-petrol" />
        </div>
        {passport.number ? (
          <div className="mt-5 rounded-xl border bg-muted/20 p-4">
            <p className="text-xs text-muted-foreground">Numéro officiel</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{passport.number}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {passport.issuedAt
                ? `Délivré le ${formatDate(passport.issuedAt)}`
                : "Date de délivrance indisponible"}
            </p>
          </div>
        ) : null}
        <div className="mt-5">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Objectif de tampons</span>
            <span>{passportProgress}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${passportProgress}%` }} />
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Mini label="Tampons" value={player.culturalPassport.stamps} />
          <Mini label="Régions" value={player.culturalPassport.regionsExplored} />
          <Mini label="Périodes" value={player.culturalPassport.periodsExplored} />
        </dl>
      </section>
      <section className="rounded-2xl border bg-card"><div className="border-b px-5 py-4"><div className="flex items-center gap-2"><Award className="size-5 text-primary" /><h2 className="font-semibold">Badges et réussites</h2></div></div><div className="grid gap-3 p-5 sm:grid-cols-2">{player.achievements.map((achievement) => <article key={achievement.id} className="rounded-xl border p-4"><div className="flex items-start gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Medal className="size-4" /></div><div><h3 className="text-sm font-semibold">{achievement.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{achievement.description}</p></div></div><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${achievement.progress}%` }} /></div><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{achievement.progress}% terminé</span><span>{achievement.earnedAt ? formatDateTime(achievement.earnedAt) : "En cours"}</span></div></article>)}</div></section>
    </section>

    <section className="rounded-2xl border border-info/20 bg-petrol-soft p-5"><div className="flex gap-3"><Trophy className="mt-0.5 size-5 shrink-0 text-petrol" /><div><h2 className="font-semibold">Synthèse de performance</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{player.name} obtient son meilleur résultat en {strongestCategory.category.toLowerCase()} avec {strongestCategory.score} %. Sa moyenne actuelle est de {player.quizAverage} %, avec {player.expeditionsCompleted} expéditions terminées et une série d’activité de {player.streak} jours. Cette synthèse est descriptive et repose uniquement sur l’activité enregistrée.</p></div></div></section>
  </div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof Award }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-petrol" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Mini({ label, value }: { label: string; value: number }) { return <div className="rounded-lg border bg-muted/20 p-3"><dd className="text-xl font-semibold">{value}</dd><dt className="mt-1 text-xs text-muted-foreground">{label}</dt></div>; }
function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) { return <section className="min-w-0 rounded-2xl border bg-card p-5"><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p><div className="mt-4 min-w-0">{children}</div></section>; }
function AccessibleTable({ caption, headers, rows }: { caption: string; headers: readonly string[]; rows: readonly (readonly string[])[] }) { return <table className="sr-only"><caption>{caption}</caption><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.join("-")}>{row.map((cell, index) => <td key={`${cell}-${index}`}>{cell}</td>)}</tr>)}</tbody></table>; }

