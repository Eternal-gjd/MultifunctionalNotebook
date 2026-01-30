import { Window } from 'happy-dom'
const window = new Window()
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  Node: window.Node,
  Element: window.Element,
  HTMLElement: window.HTMLElement,
  SVGElement: (window as any).SVGElement || window.Element
})

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('composables/useToast', () => {
  beforeEach(async () => {
    const { useToast } = await import('~/composables/useToast')
    const toast = useToast()
    toast.toasts.value = []
  })

  afterEach(() => {
  })

  it('adds and removes toast', async () => {
    const { useToast } = await import('~/composables/useToast')
    const toast = useToast()
    expect(toast.toasts.value).toHaveLength(0)

    const id = toast.add('hello', 'info', 0)
    expect(toast.toasts.value).toHaveLength(1)
    expect(toast.toasts.value[0]).toMatchObject({ id, message: 'hello', type: 'info' })

    toast.remove(id)
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('auto-dismisses after duration', async () => {
    const { useToast } = await import('~/composables/useToast')
    const toast = useToast()
    toast.add('bye', 'success', 10)
    expect(toast.toasts.value).toHaveLength(1)

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(toast.toasts.value).toHaveLength(0)
  })

  it('does not auto-dismiss when duration <= 0', async () => {
    const { useToast } = await import('~/composables/useToast')
    const toast = useToast()
    toast.add('persist', 'warning', 0)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(toast.toasts.value).toHaveLength(1)
  })

  it('supports type helpers', async () => {
    const { useToast } = await import('~/composables/useToast')
    const toast = useToast()
    toast.success('ok', 0)
    toast.error('err', 0)
    toast.warning('warn', 0)
    toast.info('info', 0)

    expect(toast.toasts.value.map((t) => t.type)).toEqual(['success', 'error', 'warning', 'info'])
  })
})
