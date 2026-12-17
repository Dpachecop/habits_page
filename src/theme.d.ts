// Contrato del script de inicio public/tema.js, disponible antes de cargar React.
export type Theme = 'light' | 'dark' | 'system'

export interface ThemeController {
  current: () => Theme
  subscribe: (notify: () => void) => () => void
  select: (value: Theme) => void
}

declare global {
  interface Window {
    ritmoTheme: ThemeController
  }
}
