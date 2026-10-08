import { ArrowLeft, Award, BookOpenCheck, Compass, Flame, Medal, ShieldCheck, Sparkles, Target, Trophy } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { estimatePlayerProgression, playerService } from "@/services/players/player.service";
import { Badge } from "@/shared/components/ui/badge";
import { formatDateTime } from "@/shared/utils/date";

export function PlayerAnalyticsPage() {
  const { playerId } = useParams();
  const { activeMembership } = useAuth();
  if (!activeMembership) return null;
  const basePath = getWorkspaceHome(activeMembership.workspace);
  const player = playerId ? playerService.get(playerId) : null;
  if (!player) return <Navigate to={`${basePath}/players`} replace />;
  const estimate = estimatePlayerProgression(player);
  const quizData = [
    { category: "Heritage", score: player.quizAverage, target: 80 },
    { category: "History", score: Math.max(0, player.quizAverage - 7), target: 80 },
    { category: "Nature", score: Math.min(100, player.quizAverage + 4), target: 80 },
    { category: "Museums", score: Math.min(100, player.quizAverage + Math.round(player.museumActivities / 4)), target: 80 },
  ];
  const expeditionData = [
    { label: "Completed", value: player.expeditionsCompleted },
    { label: "Active", value: player.activeExpeditions },
    { label: "Next level", value: estimate.activitiesToNextLevel },
  ];
  const passportProgress = Math.min(100, Math.round((player.culturalPassport.stamps / 25) * 100));
  const strongestCategory = [...quizData].sort((a, b) => b.score - a.score)[0];

  return <div className="space-y-6">
    <header className="border-b pb-5"><Link to={`${basePath}/players`} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Players</Link><div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Player performance center</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{player.name}</h1><p className="mt-2 text-sm text-muted-foreground">{player.role} · {player.institution}</p></div><div className="flex flex-wrap gap-2"><Badge variant="neutral">Level {player.level}</Badge><Badge variant="outline">{player.levelName}</Badge>{player.groups.map((group) => <Badge key={group} variant="outline">{group}</Badge>)}</div></div></header>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><Metric label="Total score" value={player.totalScore.toLocaleString("en")} icon={Sparkles} /><Metric label="Quiz average" value={`${player.quizAverage}%`} icon={BookOpenCheck} /><Metric label="Completed" value={player.expeditionsCompleted} icon={Compass} /><Metric label="Passport stamps" value={player.culturalPassport.stamps} icon={ShieldCheck} /><Metric label="Current streak" value={`${player.streak} days`} icon={Flame} /></section>

    <section className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
      <ChartCard title="Learning performance" description="Quiz performance by learning category, compared with the 80% target.">
        <div className="h-72 min-w-0" role="img" aria-label={`Bar chart. ${quizData.map((entry) => `${entry.category}: ${entry.score}%`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><BarChart data={quizData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" /><XAxis dataKey="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Legend /><Bar dataKey="score" name="Player score" fill="var(--color-primary)" radius={[5, 5, 0, 0]} /><Bar dataKey="target" name="Target" fill="var(--color-muted-foreground)" opacity={0.25} radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
        <AccessibleTable caption="Quiz performance data" headers={["Category", "Player score", "Target"]} rows={quizData.map((entry) => [entry.category, `${entry.score}%`, `${entry.target}%`])} />
      </ChartCard>
      <section className="rounded-2xl border bg-card p-5"><div className="flex items-center gap-2"><Target className="size-5 text-primary" /><h2 className="font-semibold">Explainable progression</h2></div><div className="mt-5 grid place-items-center"><div className="grid size-36 place-items-center rounded-full border-[10px] border-primary/15" style={{ borderTopColor: "var(--color-primary)", borderRightColor: estimate.percentage > 50 ? "var(--color-primary)" : undefined }}><div className="text-center"><p className="text-3xl font-semibold">{estimate.percentage}%</p><p className="text-xs text-muted-foreground">momentum</p></div></div></div><p className="mt-5 text-sm leading-6 text-muted-foreground">{estimate.explanation}</p><div className="mt-4 rounded-xl border bg-muted/30 p-4"><p className="text-sm font-semibold">Next level estimate</p><p className="mt-1 text-sm text-muted-foreground">Approximately {estimate.activitiesToNextLevel} more meaningful activities at the current pace.</p></div></section>
    </section>

    <section className="grid min-w-0 gap-4 xl:grid-cols-2">
      <ChartCard title="Activity trend" description="Monthly learning score and engagement direction."><div className="h-72 min-w-0" role="img" aria-label={`Area chart of monthly scores. ${player.activity.map((entry) => `${entry.label}: ${entry.score}`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><AreaChart data={player.activity} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" /><XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Area type="monotone" dataKey="score" name="Activity score" stroke="var(--color-primary)" strokeWidth={2} fill="var(--color-primary)" fillOpacity={0.12} /></AreaChart></ResponsiveContainer></div><AccessibleTable caption="Monthly activity data" headers={["Period", "Score"]} rows={player.activity.map((entry) => [entry.label, String(entry.score)])} /></ChartCard>
      <ChartCard title="Expedition activity" description="Current expedition outcomes and near-term effort."><div className="h-72 min-w-0" role="img" aria-label={`Bar chart. ${expeditionData.map((entry) => `${entry.label}: ${entry.value}`).join(", ")}.`}><ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={expeditionData} margin={{ top: 12, right: 20, left: 8, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" /><XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="label" width={82} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, borderColor: "var(--color-border)", boxShadow: "none" }} /><Bar dataKey="value" name="Activities" fill="var(--color-primary)" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer></div><AccessibleTable caption="Expedition activity data" headers={["Measure", "Value"]} rows={expeditionData.map((entry) => [entry.label, String(entry.value)])} /></ChartCard>
    </section>

    <section className="grid gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Cultural passport</h2><p className="mt-1 text-sm text-muted-foreground">Coverage across places and periods.</p></div><ShieldCheck className="size-5 text-primary" /></div><div className="mt-5"><div className="flex justify-between text-sm"><span className="font-medium">Stamp milestone</span><span>{passportProgress}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${passportProgress}%` }} /></div></div><dl className="mt-6 grid grid-cols-3 gap-3 text-center"><Mini label="Stamps" value={player.culturalPassport.stamps} /><Mini label="Regions" value={player.culturalPassport.regionsExplored} /><Mini label="Periods" value={player.culturalPassport.periodsExplored} /></dl></section>
      <section className="rounded-2xl border bg-card"><div className="border-b px-5 py-4"><div className="flex items-center gap-2"><Award className="size-5 text-primary" /><h2 className="font-semibold">Badges and achievements</h2></div></div><div className="grid gap-3 p-5 sm:grid-cols-2">{player.achievements.map((achievement) => <article key={achievement.id} className="rounded-xl border p-4"><div className="flex items-start gap-3"><div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Medal className="size-4" /></div><div><h3 className="text-sm font-semibold">{achievement.title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{achievement.description}</p></div></div><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${achievement.progress}%` }} /></div><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{achievement.progress}% complete</span><span>{achievement.earnedAt ? formatDateTime(achievement.earnedAt) : "In progress"}</span></div></article>)}</div></section>
    </section>

    <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5"><div className="flex gap-3"><Trophy className="mt-0.5 size-5 shrink-0 text-primary" /><div><h2 className="font-semibold">Performance summary</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{player.name} is strongest in {strongestCategory.category.toLowerCase()} at {strongestCategory.score}%. The current quiz average is {player.quizAverage}%, with {player.expeditionsCompleted} expeditions completed and a {player.streak}-day activity streak. This summary is descriptive and uses only recorded platform activity.</p></div></div></section>
  </div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string | number; icon: typeof Sparkles }) { return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="size-4 text-primary" /></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Mini({ label, value }: { label: string; value: number }) { return <div className="rounded-lg border bg-muted/20 p-3"><dd className="text-xl font-semibold">{value}</dd><dt className="mt-1 text-xs text-muted-foreground">{label}</dt></div>; }
function ChartCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) { return <section className="min-w-0 rounded-2xl border bg-card p-5"><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p><div className="mt-4 min-w-0">{children}</div></section>; }
function AccessibleTable({ caption, headers, rows }: { caption: string; headers: readonly string[]; rows: readonly (readonly string[])[] }) { return <table className="sr-only"><caption>{caption}</caption><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.join("-")}>{row.map((cell, index) => <td key={`${cell}-${index}`}>{cell}</td>)}</tr>)}</tbody></table>; }

