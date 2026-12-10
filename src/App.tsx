import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ProgressProvider } from './context/ProgressContext'
import { PackageProvider } from './context/PackageContext'
import { AppShell } from './components/layout/AppShell'
import { HomePage } from './pages/HomePage'
import { LearningCenterPage } from './pages/LearningCenter'
import { LessonPage } from './pages/LessonPage'
import { ArcadePage } from './pages/Arcade'
import { GenerateQuestionsPage } from './pages/GenerateQuestionsPage'
import { GamePage } from './pages/GamePage'
import { PlaygroundPage } from './pages/Playground'
import { ProgressPage } from './pages/ProgressPage'
import { AchievementsPage } from './pages/AchievementsPage'
import { GlossaryPage } from './pages/GlossaryPage'
import { VisualizersPage } from './pages/VisualizersPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <ProgressProvider>
      <PackageProvider>
        <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="learn" element={<LearningCenterPage />} />
            <Route path="learn/:lessonId" element={<LessonPage />} />
            <Route path="visualizers" element={<VisualizersPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="arcade" element={<ArcadePage />} />
            <Route path="arcade/:modeId" element={<GamePage />} />
            <Route path="generate" element={<GenerateQuestionsPage />} />
            <Route path="playground" element={<PlaygroundPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="achievements" element={<AchievementsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          </Routes>
        </BrowserRouter>
      </PackageProvider>
    </ProgressProvider>
  )
}
