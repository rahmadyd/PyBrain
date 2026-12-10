import React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { ReactElement } from 'react'
import { ProgressProvider } from '../src/context/ProgressContext'
import { PackageProvider } from '../src/context/PackageContext'
import { HomePage } from '../src/pages/HomePage'
import { LearningCenterPage } from '../src/pages/LearningCenter'
import { LessonPage } from '../src/pages/LessonPage'
import { ArcadePage } from '../src/pages/Arcade'
import { GamePage } from '../src/pages/GamePage'
import { ProgressPage } from '../src/pages/ProgressPage'
import { AchievementsPage } from '../src/pages/AchievementsPage'
import { GlossaryPage } from '../src/pages/GlossaryPage'
import { VisualizersPage } from '../src/pages/VisualizersPage'
import { NotFoundPage } from '../src/pages/NotFoundPage'

function render(name: string, element: ReactElement, path = '/') {
  try {
    const html = renderToString(
      <ProgressProvider>
        <PackageProvider>
          <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
        </PackageProvider>
      </ProgressProvider>,
    )
    if (!html || html.length < 50) throw new Error('empty output')
    console.log(`  ✓ ${name} (${html.length} chars)`)
  } catch (error) {
    console.error(`  ✗ ${name}:`, error)
    process.exitCode = 1
  }
}

render('Home', <HomePage />)
render('Learning Center', <LearningCenterPage />)
render(
  'Lesson',
  <Routes>
    <Route path="/learn/:lessonId" element={<LessonPage />} />
  </Routes>,
  '/learn/variables',
)
render('Arcade', <ArcadePage />)
for (const mode of ['brain-quiz', 'predict-output', 'bug-hunter', 'code-puzzle', 'code-completion', 'logic-lab', 'memory-match', 'daily-challenge', 'survival', 'boss-battle']) {
  render(
    `Game: ${mode}`,
    <Routes>
      <Route path="/arcade/:modeId" element={<GamePage />} />
    </Routes>,
    `/arcade/${mode}`,
  )
}
render('Progress', <ProgressPage />)
render('Achievements', <AchievementsPage />)
render('Glossary', <GlossaryPage />)
render('Visualizers', <VisualizersPage />)
render('404', <NotFoundPage />)
