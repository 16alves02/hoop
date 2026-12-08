/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext, useRef, type ReactNode } from "react"
import { produtos, type Produto } from "../data/produtos"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage } from "./storage"
import {
  adicionarAosFavoritos,
  removerDosFavoritos,
  validarFavoritosGuardados,
} from "./favoritosLogic"

interface FavoritosContextType {
  favoritos: Produto[]
  adicionarFavorito: (produto: Produto) => void
  removerFavorito: (id: number) => void
  estaNosFavoritos: (id: number) => boolean
  quantidadeFavoritos: number
}

export const FavoritosContext = createContext<FavoritosContextType>({
  favoritos: [],
  adicionarFavorito: () => {},
  removerFavorito: () => {},
  estaNosFavoritos: () => false,
  quantidadeFavoritos: 0,
})

export const FavoritosProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const avisoStorageRef = useRef(false)
  const primeiraPersistenciaRef = useRef(true)
  const [favoritos, setFavoritos] = useState<Produto[]>(() => {
    const resultado = lerJsonStorage("hoop_favoritos", value => validarFavoritosGuardados(value, produtos), [])
    return resultado.ok ? resultado.value : []
  })

  useEffect(() => {
    if (primeiraPersistenciaRef.current) {
      primeiraPersistenciaRef.current = false
      return
    }

    const guardado = escreverStorage("hoop_favoritos", JSON.stringify(favoritos))
    if (!guardado && !avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível guardar os favoritos neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    } else if (guardado) {
      avisoStorageRef.current = false
    }
  }, [favoritos, addToast])

  const adicionarFavorito = (produto: Produto) => {
    setFavoritos(prev => adicionarAosFavoritos(prev, produto))
  }

  const removerFavorito = (id: number) => {
    setFavoritos(prev => removerDosFavoritos(prev, id))
  }

  return (
    <FavoritosContext.Provider
      value={{
        favoritos,
        adicionarFavorito,
        removerFavorito,
        estaNosFavoritos: id => favoritos.some(item => item.id === id),
        quantidadeFavoritos: favoritos.length,
      }}
    >
      {children}
    </FavoritosContext.Provider>
  )
}
