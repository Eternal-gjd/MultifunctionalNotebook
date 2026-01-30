import { vi } from 'vitest'

type Role = 'user' | 'admin'

// Setup DOM globals for Bun
export async function setupDOM() {
  if (!(globalThis as any).window) {
    const { Window } = await import('happy-dom')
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
  }
}

// Installs minimal Nuxt/Nitro auto-imported globals used by server handlers.
export function installNitroTestGlobals() {
  const g = globalThis as any

  if (!g.defineEventHandler) g.defineEventHandler = (fn: any) => fn
  if (!g.readBody) g.readBody = async (event: any) => event?.__body ?? {}
  if (!g.getQuery) g.getQuery = (event: any) => event?.__query ?? {}
  if (!g.getRouterParam) g.getRouterParam = (event: any, name: string) => event?.__params?.[name]
  if (!g.setResponseStatus) {
    g.setResponseStatus = (event: any, code: number) => {
      if (event?.node?.res) event.node.res.statusCode = code
    }
  }

  if (!g.setResponseHeaders) {
    g.setResponseHeaders = (event: any, headers: Record<string, string>) => {
      event.__headers = { ...(event.__headers || {}), ...headers }
    }
  }

  // Nuxt auto-imports createError; in tests we emulate the shape commonly asserted.
  if (!g.createError) {
    g.createError = ({ statusCode, message }: { statusCode: number; message: string }) => {
      const err: any = new Error(message)
      err.statusCode = statusCode
      err.statusMessage = message
      return err
    }
  }

  // Used by auditLog.ts in runtime; keep safe defaults for unit tests.
  if (!g.getRequestIP) g.getRequestIP = () => '127.0.0.1'
}

// Mock session helper.
// Usage: call BEFORE importing the module that imports '#auth'.
export function mockSession(user: { id: string; email: string; role: Role; name?: string } | null) {
  const getServerSession = vi
    .fn()
    .mockResolvedValue(user ? { user: { name: 'Test', ...user } } : null)
  vi.doMock('#auth', () => ({ getServerSession }))
  return getServerSession
}

// Mock event helper.
export function createMockEvent(
  body: any = undefined,
  params: Record<string, any> = {},
  query: Record<string, any> = {}
) {
  return {
    __body: body,
    __params: params,
    __query: query,
    context: {},
    node: {
      req: { headers: {}, method: 'GET' },
      res: { statusCode: 200 }
    }
  } as any
}

// Mock $fetch helper that satisfies Nuxt's $Fetch type (includes .raw and .create)
export function createMockFetch() {
  const mockFn = vi.fn() as any
  mockFn.raw = vi.fn()
  mockFn.create = vi.fn(() => mockFn)
  return mockFn
}
