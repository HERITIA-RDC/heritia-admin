import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthGuard } from "@/app/guards/auth-guard";
import { PermissionGuard } from "@/app/guards/permission-guard";
import { WorkspaceGuard } from "@/app/guards/workspace-guard";
import { AdminShell } from "@/app/layouts/admin-shell";
import { NotFoundPage } from "@/app/pages/not-found-page";
import { UnauthorizedPage } from "@/app/pages/unauthorized-page";
import { LoginPage } from "@/features/authentication/pages/login-page";
import { Loader } from "@/shared/components/feedback/loader";

const DashboardPage = lazy(() => import("@/features/dashboard/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const UsersPage = lazy(() => import("@/features/users/pages/users-page").then((module) => ({ default: module.UsersPage })));
const InstitutionsPage = lazy(() => import("@/features/institutions/pages/institutions-page").then((module) => ({ default: module.InstitutionsPage })));
const VerificationPage = lazy(() => import("@/features/verification/pages/verification-page").then((module) => ({ default: module.VerificationPage })));
const ArticlesPage = lazy(() => import("@/features/articles/pages/articles-page").then((module) => ({ default: module.ArticlesPage })));
const MuseumPage = lazy(() => import("@/features/museum/pages/museum-page").then((module) => ({ default: module.MuseumPage })));
const ParksPage = lazy(() => import("@/features/parks/pages/parks-page").then((module) => ({ default: module.ParksPage })));
const ExplorerPage = lazy(() => import("@/features/explorer/pages/explorer-page").then((module) => ({ default: module.ExplorerPage })));
const ChronologyPage = lazy(() => import("@/features/chronology/pages/chronology-page").then((module) => ({ default: module.ChronologyPage })));
const ExpeditionsPage = lazy(() => import("@/features/expeditions/pages/expeditions-page").then((module) => ({ default: module.ExpeditionsPage })));
const CommunitiesPage = lazy(() => import("@/features/communities/pages/communities-page").then((module) => ({ default: module.CommunitiesPage })));
const ModerationPage = lazy(() => import("@/features/moderation/pages/moderation-page").then((module) => ({ default: module.ModerationPage })));
const NotificationsPage = lazy(() => import("@/features/notifications/pages/notifications-page").then((module) => ({ default: module.NotificationsPage })));
const AuditPage = lazy(() => import("@/features/audit/pages/audit-page").then((module) => ({ default: module.AuditPage })));
const SettingsPage = lazy(() => import("@/features/settings/pages/settings-page").then((module) => ({ default: module.SettingsPage })));
const ContributionsPage = lazy(() => import("@/features/contributions/pages/contributions-page").then((module) => ({ default: module.ContributionsPage })));
const ReviewCenterPage = lazy(() => import("@/features/contributions/pages/review-center-page").then((module) => ({ default: module.ReviewCenterPage })));
const ArchivesPage = lazy(() => import("@/features/contributions/pages/archives-page").then((module) => ({ default: module.ArchivesPage })));
const DesignSystemPage = lazy(() => import("@/app/pages/DesignSystemPage").then((module) => ({ default: module.DesignSystemPage })));

function PageSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loader variant="page" />}>{children}</Suspense>;
}

function ProtectedPage({ permission, children }: { permission: `${string}.${string}`; children: React.ReactNode }) {
  return (
    <Route element={<PermissionGuard permission={permission} />}>
      <Route index element={<PageSuspense>{children}</PageSuspense>} />
    </Route>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/dev/design-system" element={<PageSuspense><DesignSystemPage /></PageSuspense>} />

      <Route element={<AuthGuard />}>
        <Route element={<WorkspaceGuard expectedType="HERITIA" />}>
          <Route path="/admin" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="users.read" />}><Route path="users" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="institutions" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route path="content" element={<Navigate to="../articles" replace />} />
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="articles" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.review" />}><Route path="validation" element={<PageSuspense><ReviewCenterPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="museum.read" />}><Route path="museum" element={<PageSuspense><MuseumPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="parks.read" />}><Route path="parks" element={<PageSuspense><ParksPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="explorer.read" />}><Route path="explorer" element={<PageSuspense><ExplorerPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="chronology.read" />}><Route path="chronology" element={<PageSuspense><ChronologyPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}><Route path="expeditions" element={<PageSuspense><ExpeditionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="communities.read" />}><Route path="communities" element={<PageSuspense><CommunitiesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="moderation.read" />}><Route path="moderation" element={<PageSuspense><ModerationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="audit.read" />}><Route path="audit" element={<PageSuspense><AuditPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="MUSEUM" />}>
          <Route path="/museum/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="museum.read" />}><Route path="collections" element={<PageSuspense><MuseumPage /></PageSuspense>} /><Route path="objects" element={<PageSuspense><MuseumPage /></PageSuspense>} /><Route path="exhibitions" element={<PageSuspense><MuseumPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="audit.read" />}><Route path="audit" element={<PageSuspense><AuditPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="NATIONAL_PARK" />}>
          <Route path="/park/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="parks.read" />}><Route path="nature" element={<PageSuspense><ParksPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}><Route path="expeditions" element={<PageSuspense><ExpeditionsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="SCHOOL" />}><Route path="/school/:workspaceId" element={<AdminShell />}>{ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}<Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="expeditions.read" />}><Route path="expeditions" element={<PageSuspense><ExpeditionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route></Route></Route>
        <Route element={<WorkspaceGuard expectedType="UNIVERSITY" />}><Route path="/university/:workspaceId" element={<AdminShell />}>{ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}<Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="expeditions.read" />}><Route path="expeditions" element={<PageSuspense><ExpeditionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route></Route></Route>
        <Route element={<WorkspaceGuard expectedType="EXPERT" />}><Route path="/expert" element={<AdminShell />}>{ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}<Route element={<PermissionGuard permission="settings.read" />}><Route path="profile" element={<PageSuspense><SettingsPage /></PageSuspense>} /><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="articles.read" />}><Route path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="verification.read" />}><Route path="documents" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route><Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route></Route></Route>
      </Route>

      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
