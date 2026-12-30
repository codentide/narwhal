import { Bug, Dumbbell, Layers } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { worktreeGroupIcon, worktreeGroupIconOptions } from './worktree-group-icons'

describe('worktree group icons', () => {
  it('resolves a stored id and falls back to the default for older or unknown ids', () => {
    expect(worktreeGroupIcon('bug')).toBe(Bug)
    expect(worktreeGroupIcon(undefined)).toBe(Layers)
    expect(worktreeGroupIcon('gone')).toBe(Layers)
  })

  it('keeps drawing and offering a stored icon the picker no longer lists', () => {
    const ids = (current?: string) => worktreeGroupIconOptions(current).map((option) => option.id)
    expect(worktreeGroupIcon('dumbbell')).toBe(Dumbbell)
    expect(ids()).not.toContain('dumbbell')
    expect(ids('dumbbell')).toContain('dumbbell')
  })
})
