export interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'info'
}

interface ConfirmState {
  isOpen: boolean
  options: ConfirmOptions | null
}

// Module-scoped resolver to avoid storing functions in reactive state
let activeResolve: ((value: boolean) => void) | null = null

export function useConfirm() {
  // Use Nuxt useState for SSR-safe reactive state
  const state = useState<ConfirmState>('confirm-dialog', () => ({
    isOpen: false,
    options: null
  }))

  const confirm = (options: ConfirmOptions): Promise<boolean> => {
    // SSR safety: return false immediately on server
    if (import.meta.server) {
      return Promise.resolve(false)
    }

    return new Promise((resolve) => {
      // If another confirm is already open, resolve the previous one as false
      if (activeResolve) {
        activeResolve(false)
      }

      // Store resolver in module scope (not in state)
      activeResolve = resolve

      // Set up the new confirm dialog
      state.value = {
        isOpen: true,
        options
      }
    })
  }

  const resolveConfirm = (value: boolean) => {
    if (activeResolve) {
      activeResolve(value)
      activeResolve = null
    }
    state.value = {
      isOpen: false,
      options: null
    }
  }

  return {
    state,
    confirm,
    resolveConfirm
  }
}
