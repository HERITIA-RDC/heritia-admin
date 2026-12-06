import {
  Archive,
  Bell,
  BookOpen,
  Building2,
  CalendarRange,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Flag,
  Gauge,
  Gem,
  Landmark,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  PanelLeftClose,
  Settings,
  ShieldCheck,
  Trees,
  Trophy,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { notificationService } from "@/services/notifications/notification.service";
import { settingsService } from "@/services/settings/settings.service";
import { ConfirmDialog } from "@/shared/components/overlays/confirm-dialog";
import { AvatarDisplay } from "@/shared/components/data-display/avatar-display";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/utils/cn";
import type { Permission, WorkspaceType } from "@/shared/types";

interface NavigationItem {
  label: string;
  path: string;
  permission: Permission;
  icon: typeof Gauge;
  section?: string;
}

const platformNavigation: readonly NavigationItem[] = [
  { label: "Vue générale", path: "/admin", permission: "dashboard.read", icon: Gauge, section: "Pilotage" },
  { label: "Gouvernance", path: "/admin/governance", permission: "governance.read", icon: ShieldCheck },
  { label: "Messagerie", path: "/admin/messages", permission: "messages.read", icon: MessageSquare },
  { label: "Utilisateurs", path: "/admin/users", permission: "users.read", icon: Users },
  { label: "Joueurs", path: "/admin/players", permission: "players.read", icon: Trophy },
  { label: "Institutions", path: "/admin/institutions", permission: "institutions.read", icon: Building2 },
  { label: "Vérification", path: "/admin/verification", permission: "verification.read", icon: FileCheck2, section: "Conformité" },
  { label: "Articles", path: "/admin/articles", permission: "articles.read", icon: FileText },
  { label: "Contributions", path: "/admin/contributions", permission: "articles.read", icon: FileText },
  { label: "Trésors de la semaine", path: "/admin/treasures", permission: "articles.read", icon: Gem },
  { label: "Validation", path: "/admin/validation", permission: "articles.review", icon: ClipboardCheck },
  { label: "Archives", path: "/admin/archives", permission: "archives.read", icon: Archive },
  { label: "Corbeille", path: "/admin/trash", permission: "archives.read", icon: Trash2 },
  { label: "Musée", path: "/admin/museum", permission: "museum.read", icon: Landmark },
  { label: "Parcs", path: "/admin/parks", permission: "parks.read", icon: Trees },
  { label: "Explorer", path: "/admin/explorer", permission: "explorer.read", icon: Map, section: "Découverte" },
  { label: "Chronologie", path: "/admin/chronology", permission: "chronology.read", icon: CalendarRange },
  { label: "Expéditions", path: "/admin/expeditions", permission: "expeditions.read", icon: BookOpen },
  { label: "Communautés", path: "/admin/communities", permission: "communities.read", icon: Users },
  { label: "Modération", path: "/admin/moderation", permission: "moderation.read", icon: Flag },
  { label: "Notifications", path: "/admin/notifications", permission: "notifications.read", icon: Bell, section: "Système" },
  { label: "Audit", path: "/admin/audit", permission: "audit.read", icon: ShieldCheck },
  { label: "Paramètres", path: "/admin/settings", permission: "settings.read", icon: Settings },
];

const workspaceTypeLabels: Record<WorkspaceType, string> = {
  HERITIA: "Administration HERITIA",
  SCHOOL: "École",
  UNIVERSITY: "Université",
  MUSEUM: "Musée",
  NATIONAL_PARK: "Parc national",
  COMMUNITY: "Communauté",
  EXPERT: "Expert",
};

export function AdminShell() {
  const { session, activeMembership, logout, switchWorkspace } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settingsVersion, setSettingsVersion] = useState(0);

  useEffect(() => {
    if (!session) return;
    const workspaceIds = session.user.memberships.map(({ workspace }) => workspace.id);
    const refresh = () => setUnreadCount(
      notificationService.listFor(session.user.id, workspaceIds)
        .filter((item) => !item.read).length,
    );
    refresh();
    window.addEventListener("heritia:notifications-updated", refresh);
    return () => window.removeEventListener("heritia:notifications-updated", refresh);
  }, [session]);

  useEffect(() => {
    const refresh = () => setSettingsVersion((value) => value + 1);
    window.addEventListener("heritia:settings-updated", refresh);
    return () => window.removeEventListener("heritia:settings-updated", refresh);
  }, []);

  const navigation = useMemo(() => {
    if (!activeMembership) return [];
    const permissions = activeMembership.permissions;
    if (activeMembership.workspace.type === "HERITIA") {
      return platformNavigation.filter((item) => permissions.includes(item.permission));
    }

    const home = getWorkspaceHome(activeMembership.workspace);
    const commonEntries: NavigationItem[] = [
      { label: "Vue générale", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Profil", path: `${home}/profile`, permission: "institutions.read", icon: Building2 },
      { label: "Équipe", path: `${home}/team`, permission: "users.read", icon: Users },
      { label: "Joueurs", path: `${home}/players`, permission: "players.read", icon: Trophy },
      { label: "Vérification", path: `${home}/verification`, permission: "verification.read", icon: FileCheck2 },
      { label: "Contenus", path: `${home}/content`, permission: "articles.read", icon: FileText },
      { label: "Collections", path: `${home}/collections`, permission: "museum.read", icon: Landmark },
      { label: "Patrimoine naturel", path: `${home}/nature`, permission: "parks.read", icon: Trees },
      { label: "Expéditions", path: `${home}/expeditions`, permission: "expeditions.read", icon: BookOpen },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileCheck2 },
      { label: "Trésors de la semaine", path: `${home}/treasures`, permission: "articles.read", icon: Gem },
      { label: "Archives", path: `${home}/archives`, permission: "archives.read", icon: Archive },
      { label: "Corbeille", path: `${home}/trash`, permission: "archives.read", icon: Trash2 },
      { label: "Messagerie", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Paramètres", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const expertEntries: NavigationItem[] = [
      { label: "Vue générale", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Profil", path: `${home}/profile`, permission: "settings.read", icon: Users },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileText },
      { label: "Trésors de la semaine", path: `${home}/treasures`, permission: "articles.read", icon: Gem },
      { label: "Documents", path: `${home}/documents`, permission: "verification.read", icon: FileCheck2 },
      { label: "Archives", path: `${home}/archives`, permission: "archives.read", icon: Archive },
      { label: "Corbeille", path: `${home}/trash`, permission: "archives.read", icon: Trash2 },
      { label: "Messagerie", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Paramètres", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const communityEntries: NavigationItem[] = [
      { label: "Vue générale", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Communauté", path: `${home}/community`, permission: "communities.read", icon: Users },
      { label: "Membres", path: `${home}/members`, permission: "users.read", icon: Users },
      { label: "Joueurs", path: `${home}/players`, permission: "players.read", icon: Trophy },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileText },
      { label: "Trésors de la semaine", path: `${home}/treasures`, permission: "articles.read", icon: Gem },
      { label: "Corbeille", path: `${home}/trash`, permission: "archives.read", icon: Trash2 },
      { label: "Expéditions", path: `${home}/expeditions`, permission: "expeditions.read", icon: BookOpen },
      { label: "Messagerie", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Paramètres", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const entries = activeMembership.workspace.type === "EXPERT"
      ? expertEntries
      : activeMembership.workspace.type === "COMMUNITY"
        ? communityEntries
        : commonEntries;
    return entries.filter((item) => permissions.includes(item.permission));
  }, [activeMembership]);

  if (!session || !activeMembership) return null;

  void settingsVersion;
  const profileImageUrl = session.user.avatarUrl
    || settingsService.get(
      session.user.id,
      activeMembership.workspace.id,
    )?.profileImageUrl;

  function selectWorkspace(workspaceId: string) {
    const membership = session?.user.memberships.find(({ workspace }) => workspace.id === workspaceId);
    if (!membership) return;
    switchWorkspace(workspaceId);
    navigate(getWorkspaceHome(membership.workspace));
    setMobileOpen(false);
  }

  const sidebar = (
    <>
      <div className={cn("flex h-16 items-center justify-between border-b border-white/10 px-4", collapsed && "justify-center px-2")}>
        <div className={cn("flex min-w-0 items-center gap-2.5", collapsed && "justify-center")}>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/95 ring-1 ring-white/15"><img src={heritiaLogo} alt="" className="size-8 object-contain" /></span>
          {!collapsed ? <div className="min-w-0"><p className="font-bold tracking-tight text-white">HERITIA</p><p className="truncate text-[10px] font-semibold tracking-[0.16em] text-[#8eb7d8] uppercase">Administration</p></div> : null}
        </div>
        <button className="grid size-10 place-items-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/45 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Fermer la navigation"><X className="size-5" /></button>
      </div>

      <div className="p-3 pb-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={cn("flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-2.5 text-left text-white transition-colors hover:border-steel/60 hover:bg-white/[0.11] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel", collapsed && "justify-center")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-steel/25 text-[#a9d0ec]"><Building2 className="size-4" /></span>
              {!collapsed ? <><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{activeMembership.workspace.name}</span><span className="block truncate text-xs text-white/55">{activeMembership.roles.map(({ name }) => name).join(", ")}</span></span><ChevronDown className="size-4 text-white/45" /></> : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel>Changer d’espace de travail</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {session.user.memberships.map(({ workspace }) => (
              <DropdownMenuItem key={workspace.id} onClick={() => selectWorkspace(workspace.id)}>
                <Building2 />
                <span><span className="block font-medium">{workspace.name}</span><span className="block text-xs text-muted-foreground">{workspaceTypeLabels[workspace.type]}</span></span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav aria-label="Navigation principale" className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <ul className="space-y-1">
          {navigation.map(({ label, path, icon: Icon, section }, index) => (
            <Fragment key={path}>
              {section && section !== navigation[index - 1]?.section && !collapsed ? <li className={cn("flex items-center gap-2 px-2 pb-1 text-[10px] font-semibold tracking-[0.12em] text-[#8eb7d8] uppercase after:h-px after:flex-1 after:bg-white/10", index > 0 && "pt-4")}>{section}</li> : null}
              <li>
                <NavLink to={path} end={path === getWorkspaceHome(activeMembership.workspace)} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn("group relative flex min-h-11 items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm font-medium transition-[background,color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel", isActive ? "bg-steel/25 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]" : "text-white/70 hover:bg-white/[0.08] hover:text-white", collapsed && "justify-center px-1.5")} title={collapsed ? label : undefined}>
                  {({ isActive }) => <><span className={cn("grid size-8 shrink-0 place-items-center rounded-lg transition-colors", isActive ? "bg-steel/30 text-white" : "text-white/55 group-hover:bg-white/[0.08] group-hover:text-white")}><Icon className="size-4" /></span>{!collapsed ? <><span className="min-w-0 flex-1 truncate">{label}</span>{isActive ? <span className="size-1.5 shrink-0 rounded-full bg-steel ring-4 ring-steel/15" aria-hidden="true" /> : null}</> : <span className="sr-only">{label}</span>}</>}
                </NavLink>
              </li>
            </Fragment>
          ))}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-3 text-white">
        <button className={cn("flex w-full min-w-0 items-center gap-3 rounded-xl bg-white/[0.05] p-2 text-left transition-colors hover:bg-white/[0.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel", collapsed && "justify-center")} onClick={() => navigate(`${getWorkspaceHome(activeMembership.workspace)}/settings`)} title={collapsed ? `${session.user.name} · ${activeMembership.roles.map(({ name }) => name).join(", ")} · ${activeMembership.workspace.name}` : undefined}>
          <AvatarDisplay
            name={session.user.name}
            subtitle={session.user.title}
            src={profileImageUrl}
            compact={collapsed}
            className="text-white [&_p:last-child]:text-white/55"
          />
          {!collapsed ? <Settings className="ml-auto size-4 shrink-0 text-white/45" /> : null}
        </button>
        {!collapsed ? <Button variant="ghost" size="sm" className="mt-1 w-full justify-start text-white/60 hover:bg-white/[0.08] hover:text-white" onClick={() => setLogoutOpen(true)}><LogOut />Se déconnecter</Button> : null}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen ? <button className="fixed inset-0 z-40 bg-navy/55 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Fermer la navigation" /> : null}
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-navy text-white shadow-[10px_0_30px_rgb(11_60_93/0.12)] transition-[width,transform] duration-200 lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full", collapsed && "lg:w-20")}>{sidebar}</aside>
      <div className={cn("transition-[padding] lg:pl-64", collapsed && "lg:pl-20")}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => { setCollapsed(false); setMobileOpen(true); }} aria-label="Ouvrir la navigation"><Menu /></Button>
            <Button variant="ghost" size="icon" className="hidden lg:inline-flex" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Déployer la navigation" : "Réduire la navigation"}><PanelLeftClose className={cn(collapsed && "rotate-180")} /></Button>
            <div className="ml-1"><p className="text-sm font-semibold">{activeMembership.workspace.name}</p><p className="hidden text-xs text-muted-foreground sm:block">Données persistées · identité métier de démonstration · {activeMembership.permissions.length} permissions actives</p></div>
          </div>
          <Button variant="ghost" size="icon" className="relative" aria-label={`Voir les notifications · ${unreadCount} non lues`} onClick={() => navigate(`${getWorkspaceHome(activeMembership.workspace)}/notifications`)}><Bell />{unreadCount ? <span className="absolute top-0 right-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}</Button>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Se déconnecter ?"
        description="La session locale sera supprimée de cet appareil."
        confirmLabel="Se déconnecter"
        variant="destructive"
        onConfirm={() => {
          logout();
          navigate("/login", {
            replace: true,
          });
        }}
      />
    </div>
  );
}
