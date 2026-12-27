/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/Toast';
import { CodeVerseProvider, useCodeVerse } from './context/CodeVerseContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { AiMentorPage } from './pages/AiMentorPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { CodeCoinsPage } from './pages/CodeCoinsPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { ExternalCoursesPage } from './pages/ExternalCoursesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LearningHubPage } from './pages/LearningHubPage';
import { LearningPathsPage } from './pages/LearningPathsPage';
import { MainCoursesPage } from './pages/MainCoursesPage';
import { McqArenaPage } from './pages/McqArenaPage';
import { MessagesPage } from './pages/MessagesPage';
import { PartiesPage } from './pages/PartiesPage';
import { PracticeCenterPage } from './pages/PracticeCenterPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StorePage } from './pages/StorePage';
import { VoiceRoomPage } from './pages/VoiceRoomPage';

const ViewRouter: React.FC = () => {
  const { activeView } = useCodeVerse();

  switch (activeView) {
    case 'landing':
      return <LandingPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'main-courses':
      return <MainCoursesPage />;
    case 'learning-paths':
      return <LearningPathsPage />;
    case 'learning-hub':
      return <LearningHubPage />;
    case 'external-courses':
      return <ExternalCoursesPage />;
    case 'practice-center':
      return <PracticeCenterPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'mcq-arena':
      return <McqArenaPage />;
    case 'challenges':
      return <ChallengesPage />;
    case 'leaderboard':
      return <LeaderboardPage />;
    case 'ai-mentor':
      return <AiMentorPage />;
    case 'messages':
      return <MessagesPage />;
    case 'parties':
      return <PartiesPage />;
    case 'voice-room':
      return <VoiceRoomPage />;
    case 'code-coins':
      return <CodeCoinsPage />;
    case 'store':
      return <StorePage />;
    case 'achievements':
      return <AchievementsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'progress':
      return <ProgressPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

const AppContent: React.FC = () => {
  const { activeView } = useCodeVerse();
  if (activeView === 'landing') {
    return <ViewRouter />;
  }
  return (
    <Layout>
      <ViewRouter />
    </Layout>
  );
};

export default function App() {
  return (
    <CodeVerseProvider>
      <AppContent />
      <ToastContainer />
    </CodeVerseProvider>
  );
}
