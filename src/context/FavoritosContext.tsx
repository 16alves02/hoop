/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext, useRef, type ReactNode } from "react"
import { produtos, type Produto } from "../data/produtos"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage } from "./storage"
import {
  adicionarAosFavoritos,
  removerDosFavoritos,
  serializarFavoritos,
  validarFavoritosGuardados,
} from "./favoritosLogic"

interface FavoritosContextType {
  favoritos: Produto[]
  adicionarFavorito: (produto: Produto) => void
  removerFavorito: (id: number) => void
  limparFavoritos: () => void
  estaNosFavoritos: (id: number) => boolean
  quantidadeFavoritos: number
}

export const FavoritosContext = createContext<FavoritosContextType>({
  favoritos: [],
  adicionarFavorito: () => {},
  removerFavorito: () => {},
  limparFavoritos: () => {},
  estaNosFavoritos: () => false,
  quantidadeFavoritos: 0,
})

export const FavoritosProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const avisoStorageRef = useRef(false)
  const valorPersistidoRef = useRef<string | null>(null)
  const [favoritos, setFavoritos] = useState<Produto[]>([])

  // Se a leitura inicial falhou, avisa já em vez de falhar em silêncio.
  useEffect(() => {
    const leitura = lerJsonStorage("hoop_favoritos", value => validarFavoritosGuardados(value, produtos), [])
    valorPersistidoRef.current = serializarFavoritos(leitura.value ?? [])
    // Sincronização única com o armazenamento externo após a hidratação.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavoritos(leitura.value ?? [])
    if (!leitura.ok && !avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível ler os favoritos guardados neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    }
    // Leitura única na montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const serializado = serializarFavoritos(favoritos)
    if (valorPersistidoRef.current === null) {
      // Primeira renderização: regista o estado atual sem reescrever.
      valorPersistidoRef.current = serializado
      return
    }
    if (serializado === valorPersistidoRef.current) return

    const guardado = escreverStorage("hoop_favoritos", serializado)
    if (guardado) {
      valorPersistidoRef.current = serializado
      avisoStorageRef.current = false
    } else if (!avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível guardar os favoritos neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    }
  }, [favoritos, addToast])

  // Sincroniza os favoritos entre separadores abertos da mesma loja.
  useEffect(() => {
    const aoMudarStorage = (evento: StorageEvent) => {
      if (evento.key !== "hoop_favoritos") return
      valorPersistidoRef.current = evento.newValue
      if (evento.newValue === null) {
        setFavoritos([])
        return
      }
      try {
        setFavoritos(validarFavoritosGuardados(JSON.parse(evento.newValue) as unknown, produtos))
      } catch {
        setFavoritos([])
      }
    }
    window.addEventListener("storage", aoMudarStorage)
    return () => window.removeEventListener("storage", aoMudarStorage)
  }, [])

  const adicionarFavorito = (produto: Produto) => {
    setFavoritos(prev => adicionarAosFavoritos(prev, produto))
  }

  const removerFavorito = (id: number) => {
    setFavoritos(prev => removerDosFavoritos(prev, id))
  }

  const limparFavoritos = () => setFavoritos([])

  return (
    <FavoritosContext.Provider
      value={{
        favoritos,
        adicionarFavorito,
        removerFavorito,
        limparFavoritos,
        estaNosFavoritos: id => favoritos.some(item => item.id === id),
        quantidadeFavoritos: favoritos.length,
      }}
    >
      {children}
    </FavoritosContext.Provider>
  )
}
