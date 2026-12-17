// Se carga antes de los estilos y de React para que el primer cuadro ya use el tema elegido.
;(() => {
  const key = 'ritmo.theme.v1'
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const listeners = new Set()
  const root = document.documentElement
  let preference = read()

  function read() {
    try {
      const saved = localStorage.getItem(key)
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // Si el navegador bloquea el almacenamiento, la selección dura hasta recargar.
    }
    return 'system'
  }

  function apply() {
    const dark = preference === 'system' ? system.matches : preference === 'dark'
    root.dataset.theme = dark ? 'dark' : 'light'
    root.style.colorScheme = root.dataset.theme
    document.querySelector('meta[name="theme-color"]').content = dark ? '#101714' : '#f8f9f6'
  }

  function update(value) {
    preference = value
    apply()
    listeners.forEach((notify) => notify())
  }

  apply()
  system.addEventListener('change', apply)
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) update(read())
  })

  window.ritmoTheme = {
    current: () => preference,
    subscribe(notify) {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    select(value) {
      update(value)
      try {
        localStorage.setItem(key, value)
      } catch {
        // El cambio se mantiene en esta pestaña.
      }
    },
  }
})()
