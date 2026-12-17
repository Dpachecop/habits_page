import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import type { ThemeController } from '../src/theme.d.ts'

const script = readFileSync(new URL('../public/tema.js', import.meta.url), 'utf8')
const key = 'ritmo.theme.v1'

function browser(saved = '', blocked = false) {
  const values = new Map([[key, saved]])
  const localStorage = {
    getItem(name: string) {
      if (blocked) throw new Error('Sin acceso')
      return values.get(name)
    },
    setItem(name: string, value: string) {
      if (blocked) throw new Error('Sin acceso')
      values.set(name, value)
    },
  }
  const system = Object.assign(new EventTarget(), { matches: true })
  const page = new EventTarget() as EventTarget & { ritmoTheme: ThemeController }
  Object.assign(page, { matchMedia: () => system })
  const root = { dataset: { theme: '' }, style: { colorScheme: '' } }
  const meta = { content: '' }
  const document = { documentElement: root, querySelector: () => meta }
  runInNewContext(script, { window: page, document, localStorage })
  return {
    theme: page.ritmoTheme,
    root,
    meta,
    values,
    changeSystem(dark: boolean) {
      system.matches = dark
      system.dispatchEvent(new Event('change'))
    },
    changeTab(value: string) {
      values.set(key, value)
      page.dispatchEvent(Object.assign(new Event('storage'), { key }))
    },
  }
}

test('Sistema sigue al dispositivo y respeta una elección manual al recargar', () => {
  const b = browser('inválido')
  assert.equal(b.theme.current(), 'system')
  assert.equal(b.root.dataset.theme, 'dark')
  b.changeSystem(false)
  assert.equal(b.root.style.colorScheme, 'light')
  b.theme.select('light')
  b.changeSystem(true)
  assert.equal(b.root.dataset.theme, 'light')
  assert.deepEqual([...b.values], [[key, 'light']])
  const next = browser(b.values.get(key))
  assert.equal(next.root.dataset.theme, 'light')
  next.theme.select('system')
  assert.equal(next.root.dataset.theme, 'dark')
  assert.notEqual(next.meta.content, b.meta.content)
})

test('un cambio desde otra pestaña actualiza la vista y el selector', () => {
  const b = browser()
  const updates: string[] = []
  const unsubscribe = b.theme.subscribe(() => updates.push(b.theme.current()))
  b.changeTab('light')
  assert.equal(b.root.dataset.theme, 'light')
  unsubscribe()
  b.changeTab('dark')
  assert.equal(b.root.dataset.theme, 'dark')
  assert.deepEqual(updates, ['light'])
})

test('el tema se puede cambiar aunque el navegador impida guardarlo', () => {
  const b = browser('', true)
  assert.equal(b.theme.current(), 'system')
  b.theme.select('light')
  assert.equal(b.root.dataset.theme, 'light')
})
