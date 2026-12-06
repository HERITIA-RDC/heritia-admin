import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthGuard } from "@/app/guards/auth-guard";
import { PermissionGuard } from "@/app/guards/permission-guard";
import { WorkspaceGuard } from "@/app/guards/workspace-guard";
import { AdminShell } from "@/app/layouts/admin-shell";
import { NotFoundPage } from "@/app/pages/not-found-page";
import { UnauthorizedPage } from "@/app/pages/unauthorized-page";
import { LoginPage } from "@/features/authentication/pages/login-page";
import { AccessApplicationPage } from "@/features/authentication/pages/access-application-page";
import { AccessStatusPage } from "@/features/authentication/pages/access-status-page";
import { ForgotPasswordPage } from "@/features/authentication/pages/forgot-password-page";
import { ResetPasswordPage } from "@/features/authentication/pages/reset-password-page";
import { Loader } from "@/shared/components/feedback/loader";

const AboutPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.AboutPage })));
const MissionPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.MissionPage })));
const FAQPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.FAQPage })));
const DocumentationPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.DocumentationPage })));
const TermsPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.TermsPage })));
const PrivacyPage = lazy(() => import("@/features/institutional/pages").then((module) => ({ default: module.PrivacyPage })));

const DashboardPage = lazy(() => import("@/features/dashboard/pages/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const UsersPage = lazy(() => import("@/features/users/pages/users-page").then((module) => ({ default: module.UsersPage })));
const InstitutionsPage = lazy(() => import("@/features/institutions/pages/institutions-page").then((module) => ({ default: module.InstitutionsPage })));
const InstitutionDetailsPage = lazy(() => import("@/features/institutions/pages/institution-details-page").then((module) => ({ default: module.InstitutionDetailsPage })));
const VerificationPage = lazy(() => import("@/features/verification/pages/verification-page").then((module) => ({ default: module.VerificationPage })));
const ArticlesPage = lazy(() => import("@/features/articles/pages/articles-page").then((module) => ({ default: module.ArticlesPage })));
const MuseumPage = lazy(() => import("@/features/museum/pages/museum-page").then((module) => ({ default: module.MuseumPage })));
const ParksPage = lazy(() => import("@/features/parks/pages/parks-page").then((module) => ({ default: module.ParksPage })));
const ExplorerPage = lazy(() => import("@/features/explorer/pages/explorer-page").then((module) => ({ default: module.ExplorerPage })));
const ChronologyPage = lazy(() => import("@/features/chronology/pages/chronology-page").then((module) => ({ default: module.ChronologyPage })));
const ExpeditionsPage = lazy(() => import("@/features/expeditions/pages/expeditions-index-page").then((module) => ({ default: module.ExpeditionsIndexPage })));
const ExpeditionDetailsPage = lazy(() => import("@/features/expeditions/pages/expedition-details-page").then((module) => ({ default: module.ExpeditionDetailsPage })));
const ExpeditionEditorPage = lazy(() => import("@/features/expeditions/pages/expedition-editor-page").then((module) => ({ default: module.ExpeditionEditorPage })));
const WeeklyTreasuresPage = lazy(() => import("@/features/weekly-treasures/pages/weekly-treasures-page").then((module) => ({ default: module.WeeklyTreasuresPage })));
const CommunitiesPage = lazy(() => import("@/features/communities/pages/communities-page").then((module) => ({ default: module.CommunitiesPage })));
const CommunityDetailsPage = lazy(() => import("@/features/communities/pages/community-details-page").then((module) => ({ default: module.CommunityDetailsPage })));
const ModerationPage = lazy(() => import("@/features/moderation/pages/moderation-page").then((module) => ({ default: module.ModerationPage })));
const NotificationsPage = lazy(() => import("@/features/notifications/pages/notifications-page").then((module) => ({ default: module.NotificationsPage })));
const AuditPage = lazy(() => import("@/features/audit/pages/activity-audit-page").then((module) => ({ default: module.ActivityAuditPage })));
const SettingsPage = lazy(() => import("@/features/settings/pages/workspace-settings-v2-page").then((module) => ({ default: module.WorkspaceSettingsV2Page })));
const ContributionsPage = lazy(() => import("@/features/contributions/pages/contributions-index-page").then((module) => ({ default: module.ContributionsIndexPage })));
const ContributionDetailsPage = lazy(() => import("@/features/contributions/pages/contribution-details-page").then((module) => ({ default: module.ContributionDetailsPage })));
const ContributionEditorPage = lazy(() => import("@/features/contributions/pages/contribution-editor-page").then((module) => ({ default: module.ContributionEditorPage })));
const ReviewCenterPage = lazy(() => import("@/features/contributions/pages/review-center-v2-page").then((module) => ({ default: module.ReviewCenterV2Page })));
const ArchivesPage = lazy(() => import("@/features/contributions/pages/archives-v2-page").then((module) => ({ default: module.ArchivesV2Page })));
const TrashPage = lazy(() => import("@/features/trash/pages/trash-page").then((module) => ({ default: module.TrashPage })));
const DesignSystemPage = lazy(() => import("@/app/pages/DesignSystemPage").then((module) => ({ default: module.DesignSystemPage })));
const GovernancePage = lazy(() => import("@/features/governance/pages/governance-page").then((module) => ({ default: module.GovernancePage })));
const PlayersPage = lazy(() => import("@/features/players/pages/players-index-page").then((module) => ({ default: module.PlayersIndexPage })));
const PlayerAnalyticsPage = lazy(() => import("@/features/players/pages/player-analytics-page").then((module) => ({ default: module.PlayerAnalyticsPage })));
const MessagesPage = lazy(() => import("@/features/governance/pages/messages-v2-page").then((module) => ({ default: module.MessagesV2Page })));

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

function contributionRoutes() {
  return [
    <Route key="contributions" path="contributions" element={<PageSuspense><ContributionsPage /></PageSuspense>} />,
    <Route key="contributions-new" path="contributions/new" element={<PageSuspense><ContributionEditorPage /></PageSuspense>} />,
    <Route key="contributions-detail" path="contributions/:contributionId" element={<PageSuspense><ContributionDetailsPage /></PageSuspense>} />,
    <Route key="contributions-edit" path="contributions/:contributionId/edit" element={<PageSuspense><ContributionEditorPage /></PageSuspense>} />,
  ];
}

function treasureRoute() {
  return <Route key="treasures" path="treasures" element={<PageSuspense><WeeklyTreasuresPage /></PageSuspense>} />;
}

function expeditionRoutes() {
  return [
    <Route key="expeditions" path="expeditions" element={<PageSuspense><ExpeditionsPage /></PageSuspense>} />,
    <Route key="expeditions-new" path="expeditions/new" element={<PageSuspense><ExpeditionEditorPage /></PageSuspense>} />,
    <Route key="expeditions-detail" path="expeditions/:expeditionId" element={<PageSuspense><ExpeditionDetailsPage /></PageSuspense>} />,
    <Route key="expeditions-edit" path="expeditions/:expeditionId/edit" element={<PageSuspense><ExpeditionEditorPage /></PageSuspense>} />,
  ];
}

function playerRoutes() {
  return [
    <Route key="players" path="players" element={<PageSuspense><PlayersPage /></PageSuspense>} />,
    <Route key="players-detail" path="players/:playerId" element={<PageSuspense><PlayerAnalyticsPage /></PageSuspense>} />,
  ];
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/a-propos" element={<PageSuspense><AboutPage /></PageSuspense>} />
      <Route path="/mission" element={<PageSuspense><MissionPage /></PageSuspense>} />
      <Route path="/faq" element={<PageSuspense><FAQPage /></PageSuspense>} />
      <Route path="/documentation" element={<PageSuspense><DocumentationPage /></PageSuspense>} />
      <Route path="/conditions" element={<PageSuspense><TermsPage /></PageSuspense>} />
      <Route path="/confidentialite" element={<PageSuspense><PrivacyPage /></PageSuspense>} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/register/institution"
        element={<AccessApplicationPage kind="institution" />}
      />
      <Route
        path="/register/professional"
        element={<AccessApplicationPage kind="professional" />}
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/dev/design-system" element={<PageSuspense><DesignSystemPage /></PageSuspense>} />

      <Route element={<AuthGuard />}>
        <Route path="/access-status" element={<AccessStatusPage />} />
        <Route element={<WorkspaceGuard expectedType="HERITIA" />}>
          <Route path="/admin" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="governance.read" />}><Route path="governance" element={<PageSuspense><GovernancePage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="users" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="institutions" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /><Route path="institutions/:institutionId" element={<PageSuspense><InstitutionDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route path="content" element={<Navigate to="../articles" replace />} />
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="articles" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}>{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="articles.review" />}><Route path="validation" element={<PageSuspense><ReviewCenterPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="museum.read" />}><Route path="museum" element={<PageSuspense><MuseumPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="parks.read" />}><Route path="parks" element={<PageSuspense><ParksPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="explorer.read" />}><Route path="explorer" element={<PageSuspense><ExplorerPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="chronology.read" />}><Route path="chronology" element={<PageSuspense><ChronologyPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="communities.read" />}><Route path="communities" element={<PageSuspense><CommunitiesPage /></PageSuspense>} /><Route path="communities/:communityId" element={<PageSuspense><CommunityDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="moderation.read" />}><Route path="moderation" element={<PageSuspense><ModerationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="audit.read" />}><Route path="audit" element={<PageSuspense><AuditPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="MUSEUM" />}>
          <Route path="/museum/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /><Route path="profile/:institutionId" element={<PageSuspense><InstitutionDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="museum.read" />}><Route path="collections" element={<PageSuspense><MuseumPage /></PageSuspense>} /><Route path="objects" element={<PageSuspense><MuseumPage /></PageSuspense>} /><Route path="exhibitions" element={<PageSuspense><MuseumPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}>{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="audit.read" />}><Route path="audit" element={<PageSuspense><AuditPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="NATIONAL_PARK" />}>
          <Route path="/park/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /><Route path="profile/:institutionId" element={<PageSuspense><InstitutionDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="parks.read" />}><Route path="nature" element={<PageSuspense><ParksPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}>{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="SCHOOL" />}>
          <Route path="/school/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /><Route path="profile/:institutionId" element={<PageSuspense><InstitutionDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} />{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>
        <Route element={<WorkspaceGuard expectedType="UNIVERSITY" />}>
          <Route path="/university/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="institutions.read" />}><Route path="profile" element={<PageSuspense><InstitutionsPage /></PageSuspense>} /><Route path="profile/:institutionId" element={<PageSuspense><InstitutionDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="team" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="verification" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}><Route path="content" element={<PageSuspense><ArticlesPage /></PageSuspense>} />{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>
        <Route element={<WorkspaceGuard expectedType="COMMUNITY" />}>
          <Route path="/community/:workspaceId" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="communities.read" />}><Route path="community" element={<PageSuspense><CommunitiesPage /></PageSuspense>} /><Route path="community/:communityId" element={<PageSuspense><CommunityDetailsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="users.read" />}><Route path="members" element={<PageSuspense><UsersPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="players.read" />}>{playerRoutes()}</Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}>{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="expeditions.read" />}>{expeditionRoutes()}</Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>

        <Route element={<WorkspaceGuard expectedType="EXPERT" />}>
          <Route path="/expert" element={<AdminShell />}>
            {ProtectedPage({ permission: "dashboard.read", children: <DashboardPage /> })}
            <Route element={<PermissionGuard permission="settings.read" />}><Route path="profile" element={<PageSuspense><SettingsPage /></PageSuspense>} /><Route path="settings" element={<PageSuspense><SettingsPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="articles.read" />}>{contributionRoutes()}{treasureRoute()}</Route>
            <Route element={<PermissionGuard permission="archives.read" />}><Route path="archives" element={<PageSuspense><ArchivesPage /></PageSuspense>} /><Route path="trash" element={<PageSuspense><TrashPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="verification.read" />}><Route path="documents" element={<PageSuspense><VerificationPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="messages.read" />}><Route path="messages" element={<PageSuspense><MessagesPage /></PageSuspense>} /></Route>
            <Route element={<PermissionGuard permission="notifications.read" />}><Route path="notifications" element={<PageSuspense><NotificationsPage /></PageSuspense>} /></Route>
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
