import type { Lesson, Module, World } from '../../types'
import { WORLD_1 } from './world1'
import { WORLD_2 } from './world2'
import { WORLD_3 } from './world3'
import { LOCKED_WORLDS } from './worlds-locked'

export const WORLDS: World[] = [WORLD_1, WORLD_2, WORLD_3, ...LOCKED_WORLDS]

export const AVAILABLE_WORLDS = WORLDS.filter((w) => w.available)

export const ALL_LESSONS: Lesson[] = WORLDS.flatMap((w) => w.modules.flatMap((m) => m.lessons))

export const ALL_MODULES: Module[] = WORLDS.flatMap((w) => w.modules)

export function lessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id)
}

export function worldById(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id)
}

export function moduleById(id: string): Module | undefined {
  return ALL_MODULES.find((m) => m.id === id)
}

export function lessonsOfWorld(worldId: string): Lesson[] {
  return ALL_LESSONS.filter((l) => l.worldId === worldId)
}

export function nextLesson(lessonId: string): Lesson | undefined {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId)
  if (idx < 0) return undefined
  return ALL_LESSONS[idx + 1]
}

export function prevLesson(lessonId: string): Lesson | undefined {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId)
  if (idx <= 0) return undefined
  return ALL_LESSONS[idx - 1]
}

export function firstUnfinishedLesson(completed: string[]): Lesson {
  return ALL_LESSONS.find((l) => !completed.includes(l.id)) ?? ALL_LESSONS[0]
}

export function worldCompletion(worldId: string, completed: string[]): { done: number; total: number } {
  const lessons = lessonsOfWorld(worldId)
  return { done: lessons.filter((l) => completed.includes(l.id)).length, total: lessons.length }
}

export const TOPICS = Array.from(
  new Set([
    'Variabel',
    'Tipe Data',
    'String',
    'Operator',
    'Kondisi',
    'Perulangan',
    'Fungsi',
    'List',
    'Dictionary',
    'Struktur Data',
    'OOP',
    'Logika',
  ]),
)
