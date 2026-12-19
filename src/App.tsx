import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from './components/AppShell';
import { LoadingState } from './components/QueryStates';

const ActivityLogsPage = lazy(() =>
  import('./pages/ActivityLogsPage').then((module) => ({
    default: module.ActivityLogsPage,
  })),
);
const AdminUsersPage = lazy(() =>
  import('./pages/AdminUsersPage').then((module) => ({
    default: module.AdminUsersPage,
  })),
);
const AllUserScoresPage = lazy(() =>
  import('./pages/AllUserScoresPage').then((module) => ({
    default: module.AllUserScoresPage,
  })),
);
const CardCollectionsPage = lazy(() =>
  import('./pages/CardCollectionsPage').then((module) => ({
    default: module.CardCollectionsPage,
  })),
);
const DailyQuestLogsPage = lazy(() =>
  import('./pages/DailyQuestLogsPage').then((module) => ({
    default: module.DailyQuestLogsPage,
  })),
);
const GameDashboardPage = lazy(() =>
  import('./pages/GameDashboardPage').then((module) => ({
    default: module.GameDashboardPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
);
const ScoreHistoryPage = lazy(() =>
  import('./pages/ScoreHistoryPage').then((module) => ({
    default: module.ScoreHistoryPage,
  })),
);
const UsageFrequencyPage = lazy(() =>
  import('./pages/UsageFrequencyPage').then((module) => ({
    default: module.UsageFrequencyPage,
  })),
);
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((module) => ({
    default: module.UsersPage,
  })),
);

function LazyPage({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<LoadingState label="Loading view…" />}>
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/game/dashboard" replace />} />
        <Route path="game" element={<Navigate to="/game/dashboard" replace />} />
        <Route
          path="game/dashboard"
          element={
            <LazyPage>
              <GameDashboardPage />
            </LazyPage>
          }
        />
        <Route
          path="game/scores"
          element={
            <LazyPage>
              <ScoreHistoryPage />
            </LazyPage>
          }
        />
        <Route
          path="game/scores/all-users"
          element={
            <LazyPage>
              <AllUserScoresPage />
            </LazyPage>
          }
        />
        <Route
          path="game/daily-quests"
          element={
            <LazyPage>
              <DailyQuestLogsPage />
            </LazyPage>
          }
        />
        <Route
          path="game/usage"
          element={
            <LazyPage>
              <UsageFrequencyPage />
            </LazyPage>
          }
        />
        <Route
          path="game/users"
          element={
            <LazyPage>
              <UsersPage />
            </LazyPage>
          }
        />
        <Route
          path="game/collections"
          element={
            <LazyPage>
              <CardCollectionsPage />
            </LazyPage>
          }
        />
        <Route
          path="activity-logs"
          element={
            <LazyPage>
              <ActivityLogsPage />
            </LazyPage>
          }
        />
        <Route
          path="admin/users"
          element={
            <LazyPage>
              <AdminUsersPage />
            </LazyPage>
          }
        />
        <Route
          path="*"
          element={
            <LazyPage>
              <NotFoundPage />
            </LazyPage>
          }
        />
      </Route>
    </Routes>
  );
}
