/* eslint-disable react-refresh/only-export-components */
import { useState, useEffect, useContext, useRef, createContext, type ReactNode } from "react"
import { produtos, type Produto } from "../data/produtos"
import { ToastContext } from "./ToastContext"
import { lerJsonStorage, escreverStorage } from "./storage"
import {
  adicionarItemCarrinho,
  atualizarQuantidadeCarrinho,
  contarItensCarrinho,
  removerItemCarrinho,
  validarCarrinhoGuardado,
  type ItemCarrinho,
} from "./carrinhoLogic"

interface CarrinhoContextType {
  itens: ItemCarrinho[]
  carrinhoQtd: number
  adicionarProduto: (produto: Produto, tamanho?: string) => void
  removerProduto: (id: number, tamanho?: string) => void
  alterarQuantidade: (id: number, quantidade: number, tamanho?: string) => void
  limparCarrinho: () => void
}

export const CarrinhoContext = createContext<CarrinhoContextType>({
  itens: [],
  carrinhoQtd: 0,
  adicionarProduto: () => {},
  removerProduto: () => {},
  alterarQuantidade: () => {},
  limparCarrinho: () => {},
})

export const CarrinhoProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const avisoStorageRef = useRef(false)
  const primeiraPersistenciaRef = useRef(true)
  const [itens, setItens] = useState<ItemCarrinho[]>(() => {
    const resultado = lerJsonStorage("carrinho", value => validarCarrinhoGuardado(value, produtos), [])
    return resultado.ok ? resultado.value : []
  })

  useEffect(() => {
    if (primeiraPersistenciaRef.current) {
      primeiraPersistenciaRef.current = false
      return
    }

    const guardado = escreverStorage("carrinho", JSON.stringify(itens))
    if (!guardado && !avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível guardar o carrinho neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    } else if (guardado) {
      avisoStorageRef.current = false
    }
  }, [itens, addToast])

  const adicionarProduto = (produto: Produto, tamanho?: string) => {
    setItens(prev => adicionarItemCarrinho(prev, produto, tamanho))
  }

  const removerProduto = (id: number, tamanho?: string) => {
    setItens(prev => removerItemCarrinho(prev, id, tamanho))
  }

  const alterarQuantidade = (id: number, quantidade: number, tamanho?: string) => {
    setItens(prev => atualizarQuantidadeCarrinho(prev, id, quantidade, tamanho))
  }

  const limparCarrinho = () => setItens([])

  return (
    <CarrinhoContext.Provider
      value={{
        itens,
        carrinhoQtd: contarItensCarrinho(itens),
        adicionarProduto,
        removerProduto,
        alterarQuantidade,
        limparCarrinho,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  )
}
