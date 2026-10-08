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
  Users,
  X,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { getWorkspaceHome } from "@/app/router/workspace-routing";
import { useAuth } from "@/features/authentication/use-auth";
import { notificationService } from "@/services/notifications/notification.service";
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
import type { Permission } from "@/shared/types";

interface NavigationItem {
  label: string;
  path: string;
  permission: Permission;
  icon: typeof Gauge;
  section?: string;
}

const platformNavigation: readonly NavigationItem[] = [
  { label: "Overview", path: "/admin", permission: "dashboard.read", icon: Gauge, section: "Operations" },
  { label: "Governance", path: "/admin/governance", permission: "governance.read", icon: ShieldCheck },
  { label: "Messages", path: "/admin/messages", permission: "messages.read", icon: MessageSquare },
  { label: "Users", path: "/admin/users", permission: "users.read", icon: Users },
  { label: "Players", path: "/admin/players", permission: "players.read", icon: Trophy },
  { label: "Institutions", path: "/admin/institutions", permission: "institutions.read", icon: Building2 },
  { label: "Verification", path: "/admin/verification", permission: "verification.read", icon: FileCheck2, section: "Compliance" },
  { label: "Articles", path: "/admin/articles", permission: "articles.read", icon: FileText },
  { label: "Contributions", path: "/admin/contributions", permission: "articles.read", icon: FileText },
  { label: "Validation", path: "/admin/validation", permission: "articles.review", icon: ClipboardCheck },
  { label: "Archives", path: "/admin/archives", permission: "archives.read", icon: Archive },
  { label: "Museum", path: "/admin/museum", permission: "museum.read", icon: Landmark },
  { label: "Parks", path: "/admin/parks", permission: "parks.read", icon: Trees },
  { label: "Explorer", path: "/admin/explorer", permission: "explorer.read", icon: Map, section: "Discovery" },
  { label: "Chronology", path: "/admin/chronology", permission: "chronology.read", icon: CalendarRange },
  { label: "Expeditions", path: "/admin/expeditions", permission: "expeditions.read", icon: BookOpen },
  { label: "Communities", path: "/admin/communities", permission: "communities.read", icon: Users },
  { label: "Moderation", path: "/admin/moderation", permission: "moderation.read", icon: Flag },
  { label: "Notifications", path: "/admin/notifications", permission: "notifications.read", icon: Bell, section: "System" },
  { label: "Audit", path: "/admin/audit", permission: "audit.read", icon: ShieldCheck },
  { label: "Settings", path: "/admin/settings", permission: "settings.read", icon: Settings },
];

export function AdminShell() {
  const { session, activeMembership, logout, switchWorkspace } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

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

  const navigation = useMemo(() => {
    if (!activeMembership) return [];
    const permissions = activeMembership.permissions;
    if (activeMembership.workspace.type === "HERITIA") {
      return platformNavigation.filter((item) => permissions.includes(item.permission));
    }

    const home = getWorkspaceHome(activeMembership.workspace);
    const commonEntries: NavigationItem[] = [
      { label: "Overview", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Profile", path: `${home}/profile`, permission: "institutions.read", icon: Building2 },
      { label: "Team", path: `${home}/team`, permission: "users.read", icon: Users },
      { label: "Players", path: `${home}/players`, permission: "players.read", icon: Trophy },
      { label: "Verification", path: `${home}/verification`, permission: "verification.read", icon: FileCheck2 },
      { label: "Content", path: `${home}/content`, permission: "articles.read", icon: FileText },
      { label: "Collections", path: `${home}/collections`, permission: "museum.read", icon: Landmark },
      { label: "Natural heritage", path: `${home}/nature`, permission: "parks.read", icon: Trees },
      { label: "Expeditions", path: `${home}/expeditions`, permission: "expeditions.read", icon: BookOpen },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileCheck2 },
      { label: "Archives", path: `${home}/archives`, permission: "archives.read", icon: Archive },
      { label: "Messages", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Settings", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const expertEntries: NavigationItem[] = [
      { label: "Overview", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Profile", path: `${home}/profile`, permission: "settings.read", icon: Users },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileText },
      { label: "Documents", path: `${home}/documents`, permission: "verification.read", icon: FileCheck2 },
      { label: "Archives", path: `${home}/archives`, permission: "archives.read", icon: Archive },
      { label: "Messages", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Settings", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const communityEntries: NavigationItem[] = [
      { label: "Overview", path: home, permission: "dashboard.read", icon: Gauge },
      { label: "Community", path: `${home}/community`, permission: "communities.read", icon: Users },
      { label: "Members", path: `${home}/members`, permission: "users.read", icon: Users },
      { label: "Players", path: `${home}/players`, permission: "players.read", icon: Trophy },
      { label: "Contributions", path: `${home}/contributions`, permission: "articles.read", icon: FileText },
      { label: "Expeditions", path: `${home}/expeditions`, permission: "expeditions.read", icon: BookOpen },
      { label: "Messages", path: `${home}/messages`, permission: "messages.read", icon: MessageSquare },
      { label: "Notifications", path: `${home}/notifications`, permission: "notifications.read", icon: Bell },
      { label: "Settings", path: `${home}/settings`, permission: "settings.read", icon: Settings },
    ];
    const entries = activeMembership.workspace.type === "EXPERT"
      ? expertEntries
      : activeMembership.workspace.type === "COMMUNITY"
        ? communityEntries
        : commonEntries;
    return entries.filter((item) => permissions.includes(item.permission));
  }, [activeMembership]);

  if (!session || !activeMembership) return null;

  function selectWorkspace(workspaceId: string) {
    const membership = session?.user.memberships.find(({ workspace }) => workspace.id === workspaceId);
    if (!membership) return;
    switchWorkspace(workspaceId);
    navigate(getWorkspaceHome(membership.workspace));
    setMobileOpen(false);
  }

  const sidebar = (
    <>
      <div className="flex h-16 items-center justify-between border-b px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src={heritiaLogo} alt="" className="size-9 shrink-0 object-contain" />
          {!collapsed ? <div className="min-w-0"><p className="font-bold tracking-tight">HERITIA</p><p className="truncate text-[10px] font-semibold tracking-[0.16em] text-primary uppercase">Administration</p></div> : null}
        </div>
        <button className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="size-5" /></button>
      </div>

      <div className="p-3 pb-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={cn("flex w-full items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition-colors hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", collapsed && "justify-center")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Building2 className="size-4" /></span>
              {!collapsed ? <><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{activeMembership.workspace.name}</span><span className="block truncate text-xs text-muted-foreground">{activeMembership.roles.map(({ name }) => name).join(", ")}</span></span><ChevronDown className="size-4 text-muted-foreground" /></> : null}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel>Switch workspace</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {session.user.memberships.map(({ workspace }) => (
              <DropdownMenuItem key={workspace.id} onClick={() => selectWorkspace(workspace.id)}>
                <Building2 />
                <span><span className="block font-medium">{workspace.name}</span><span className="block text-xs text-muted-foreground">{workspace.type.replace("_", " ")}</span></span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 pb-3">
        <ul className="space-y-1">
          {navigation.map(({ label, path, icon: Icon, section }, index) => (
            <Fragment key={path}>
              {section && section !== navigation[index - 1]?.section && !collapsed ? <li className={cn("px-3 pb-1 text-[10px] font-semibold tracking-[0.08em] text-slate-400 uppercase", index > 0 && "pt-4")}>{section}</li> : null}
              <li>
                <NavLink to={path} end={path === getWorkspaceHome(activeMembership.workspace)} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn("relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isActive ? "bg-secondary text-secondary-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary" : "text-muted-foreground hover:bg-muted/75 hover:text-foreground", collapsed && "justify-center px-2")} title={collapsed ? label : undefined}>
                  <Icon className="size-4 shrink-0" />
                  {!collapsed ? <span>{label}</span> : <span className="sr-only">{label}</span>}
                </NavLink>
              </li>
            </Fragment>
          ))}
        </ul>
      </nav>

      <div className="border-t p-3">
        <button className={cn("flex w-full min-w-0 items-center gap-3 rounded-xl p-2 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", collapsed && "justify-center")} onClick={() => navigate(`${getWorkspaceHome(activeMembership.workspace)}/settings`)} title={collapsed ? `${session.user.name} · ${activeMembership.roles.map(({ name }) => name).join(", ")} · ${activeMembership.workspace.name}` : undefined}>
          <AvatarDisplay name={session.user.name} subtitle={session.user.title} compact={collapsed} />
          {!collapsed ? <Settings className="ml-auto size-4 shrink-0 text-muted-foreground" /> : null}
        </button>
        {!collapsed ? <Button variant="ghost" size="sm" className="mt-1 w-full justify-start text-muted-foreground" onClick={() => setLogoutOpen(true)}><LogOut />Sign out</Button> : null}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen ? <button className="fixed inset-0 z-40 bg-foreground/35 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation" /> : null}
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full", collapsed && "lg:w-20")}>{sidebar}</aside>
      <div className={cn("transition-[padding] lg:pl-64", collapsed && "lg:pl-20")}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></Button>
            <Button variant="ghost" size="icon" className="hidden lg:inline-flex" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}><PanelLeftClose className={cn(collapsed && "rotate-180")} /></Button>
            <div className="ml-1"><p className="text-sm font-semibold">{activeMembership.workspace.name}</p><p className="hidden text-xs text-muted-foreground sm:block">Demo data · {activeMembership.permissions.length} active permissions</p></div>
          </div>
          <Button variant="ghost" size="icon" className="relative" aria-label={`View notifications · ${unreadCount} unread`} onClick={() => navigate(`${getWorkspaceHome(activeMembership.workspace)}/notifications`)}><Bell />{unreadCount ? <span className="absolute top-0 right-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unreadCount > 9 ? "9+" : unreadCount}</span> : null}</Button>
        </header>
        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Sign out?"
        description="The local session will be removed from this device."
        confirmLabel="Sign out"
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
