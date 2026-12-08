type StorageResult<T> =
  | { ok: true; value: T }
  | { ok: false; value: null }

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null
    return window.localStorage
  } catch {
    return null
  }
}

export function lerStorage(chave: string): StorageResult<string | null> {
  const storage = getStorage()
  if (!storage) return { ok: false, value: null }

  try {
    return { ok: true, value: storage.getItem(chave) }
  } catch {
    return { ok: false, value: null }
  }
}

export function escreverStorage(chave: string, valor: string): boolean {
  const storage = getStorage()
  if (!storage) return false

  try {
    storage.setItem(chave, valor)
    return true
  } catch {
    return false
  }
}

export function removerStorage(chave: string): boolean {
  const storage = getStorage()
  if (!storage) return false

  try {
    storage.removeItem(chave)
    return true
  } catch {
    return false
  }
}

export function lerJsonStorage<T>(
  chave: string,
  validar: (valor: unknown) => T,
  fallback: T,
): StorageResult<T> {
  const resultado = lerStorage(chave)
  if (!resultado.ok) return { ok: false, value: null }
  if (resultado.value === null) return { ok: true, value: fallback }

  try {
    return { ok: true, value: validar(JSON.parse(resultado.value) as unknown) }
  } catch {
    // O chamador pode recuperar com o fallback; nunca deixar JSON inválido bloquear a app.
    return { ok: true, value: fallback }
  }
}
