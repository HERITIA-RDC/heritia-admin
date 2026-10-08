import { Activity, ArrowRight, Building2, FileCheck2, FileText, GraduationCap, Landmark, Microscope, ShieldAlert, Trees, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { resourceDefinitions } from "@/features/dashboard/resource-definitions-en";
import { StatCard } from "@/shared/components/data-display/stat-card";
import { StatusBadge } from "@/shared/components/feedback/status-badge";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";

export function DashboardPage() {
  const { activeMembership, session } = useAuth();
  if (!activeMembership || !session) return null;
  const home = getWorkspaceHome(activeMembership.workspace);
  const isPlatform = activeMembership.workspace.type === "HERITIA";
  const articles = resourceDefinitions.articles.records;
  const verifications = resourceDefinitions.verification.records;
  const contextStats = {
    HERITIA: [
      ["Users", "1,253", Users, "/admin/users"],
      ["Awaiting review", "14", FileCheck2, "/admin/validation?status=SUBMITTED"],
      ["Institutions", "26", Building2, "/admin/institutions"],
      ["Alerts", "3", ShieldAlert, "/admin/notifications?filter=UNREAD"],
    ],
    SCHOOL: [
      ["Team", "18", Users, `${home}/team`],
      ["Players", "184", GraduationCap, `${home}/players`],
      ["Expeditions", "7", FileText, `${home}/expeditions`],
      ["Verification", "Complete", FileCheck2, `${home}/verification`],
    ],
    UNIVERSITY: [
      ["Researchers", "42", Microscope, `${home}/team`],
      ["Players", "428", Users, `${home}/players`],
      ["Contributions", "11", FileCheck2, `${home}/contributions`],
      ["Expeditions", "6", FileText, `${home}/expeditions`],
    ],
    MUSEUM: [
      ["Collections", "18", Landmark, `${home}/collections`],
      ["Players", "34", Users, `${home}/players`],
      ["Contributions", "4", FileText, `${home}/contributions`],
      ["Media to review", "9", ShieldAlert, `${home}/content`],
    ],
    NATIONAL_PARK: [
      ["Species", "286", Trees, `${home}/nature`],
      ["Players", "57", Users, `${home}/players`],
      ["Expeditions", "8", FileText, `${home}/expeditions`],
      ["Contributions", "12", FileCheck2, `${home}/contributions`],
    ],
    COMMUNITY: [
      ["Members", "184", Users, `${home}/members`],
      ["Players", "76", GraduationCap, `${home}/players`],
      ["Challenges", "2", ShieldAlert, `${home}/community`],
      ["Expeditions", "4", FileText, `${home}/expeditions`],
    ],
    EXPERT: [
      ["Contributions", "12", FileText, `${home}/contributions`],
      ["Publications", "5", FileCheck2, `${home}/contributions?status=PUBLISHED`],
      ["Sources", "48", Microscope, `${home}/contributions`],
      ["Documents", "Verified", ShieldAlert, `${home}/documents`],
    ],
  } as const;
  const stats = contextStats[activeMembership.workspace.type];
  const statTones = ["primary", "neutral", "warning", "info"] as const;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={isPlatform ? "Central administration" : "Institution workspace"} title={`Welcome, ${session.user.name.split(" ")[0]}`} description={`Here are the most useful activities for ${activeMembership.workspace.name}. All indicators use clearly isolated demonstration data.`} actions={<Button asChild><Link to={isPlatform ? "/admin/articles" : `${home}/content`}>View content <ArrowRight /></Link></Button>} />
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key indicators">
        {stats.map(([label, value, icon, href], index) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            detail={index === 0 ? "Demonstration view" : "Active workspace"}
            trend={index === 3 ? "down" : "up"}
            tone={statTones[index]}
            icon={icon}
            href={href}
          />
        ))}
      </section>
      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Priority work</CardTitle><CardDescription>Items awaiting a decision or contribution.</CardDescription></CardHeader>
          <CardContent className="space-y-3 p-5 pt-2">
            {[...articles.slice(0, 2), ...verifications.slice(0, 1)].map((item) => (
              <div key={item.id} className="flex flex-col gap-3 rounded-xl border p-3 transition-colors hover:border-primary/20 hover:bg-secondary/20 sm:flex-row sm:items-center">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-warning/10 text-warning"><Activity className="size-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader><CardTitle>Active context</CardTitle><CardDescription>Access changes with the selected workspace.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-primary/10 bg-secondary/75 p-4"><p className="text-xs font-semibold tracking-wider text-primary uppercase">Workspace</p><p className="mt-2 font-semibold">{activeMembership.workspace.name}</p><p className="mt-1 text-xs text-muted-foreground">{activeMembership.workspace.scope}</p></div>
            <div><p className="text-sm font-semibold">Active roles</p><ul className="mt-2 space-y-2 text-sm text-muted-foreground">{activeMembership.roles.map((role) => <li key={role.id} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" />{role.name}</li>)}</ul></div>
            <p className="text-xs leading-5 text-muted-foreground">The interface adapts to your role. The HERITIA API remains the final authority for every action.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
