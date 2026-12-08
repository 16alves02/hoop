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
  serializarCarrinho,
  validarCarrinhoGuardado,
  type ItemCarrinho,
} from "./carrinhoLogic"

interface CarrinhoContextType {
  itens: ItemCarrinho[]
  carrinhoQtd: number
  adicionarProduto: (produto: Produto, tamanho?: string) => boolean
  removerProduto: (id: number, tamanho?: string) => void
  alterarQuantidade: (id: number, quantidade: number, tamanho?: string) => void
  limparCarrinho: () => void
}

export const CarrinhoContext = createContext<CarrinhoContextType>({
  itens: [],
  carrinhoQtd: 0,
  adicionarProduto: () => false,
  removerProduto: () => {},
  alterarQuantidade: () => {},
  limparCarrinho: () => {},
})

export const CarrinhoProvider = ({ children }: { children: ReactNode }) => {
  const { addToast } = useContext(ToastContext)
  const avisoStorageRef = useRef(false)
  const valorPersistidoRef = useRef<string | null>(null)
  // Começa vazio para a hidratação coincidir com o HTML pré-renderizado;
  // o armazenamento local é lido uma vez no primeiro efeito.
  const [itens, setItens] = useState<ItemCarrinho[]>([])
  const itensRef = useRef(itens)

  useEffect(() => {
    itensRef.current = itens
  }, [itens])

  useEffect(() => {
    const leitura = lerJsonStorage("carrinho", value => validarCarrinhoGuardado(value, produtos), [])
    valorPersistidoRef.current = serializarCarrinho(leitura.value ?? [])
    // Sincronização única com o armazenamento externo após a hidratação.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItens(leitura.value ?? [])
    if (!leitura.ok && !avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível ler o carrinho guardado neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    }
    // Leitura única na montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const serializado = serializarCarrinho(itens)
    if (valorPersistidoRef.current === null) {
      // Primeira renderização: regista o estado atual sem reescrever.
      valorPersistidoRef.current = serializado
      return
    }
    if (serializado === valorPersistidoRef.current) return

    const guardado = escreverStorage("carrinho", serializado)
    if (guardado) {
      valorPersistidoRef.current = serializado
      avisoStorageRef.current = false
    } else if (!avisoStorageRef.current) {
      avisoStorageRef.current = true
      addToast("Não foi possível guardar o carrinho neste dispositivo. As alterações mantêm-se apenas enquanto a página estiver aberta.", "error")
    }
  }, [itens, addToast])

  // Sincroniza o carrinho entre separadores abertos da mesma loja.
  useEffect(() => {
    const aoMudarStorage = (evento: StorageEvent) => {
      if (evento.key !== "carrinho") return
      valorPersistidoRef.current = evento.newValue
      if (evento.newValue === null) {
        setItens([])
        return
      }
      try {
        setItens(validarCarrinhoGuardado(JSON.parse(evento.newValue) as unknown, produtos))
      } catch {
        setItens([])
      }
    }
    window.addEventListener("storage", aoMudarStorage)
    return () => window.removeEventListener("storage", aoMudarStorage)
  }, [])

  const adicionarProduto = (produto: Produto, tamanho?: string): boolean => {
    const seguinte = adicionarItemCarrinho(itensRef.current, produto, tamanho)
    if (seguinte === itensRef.current) return false
    itensRef.current = seguinte
    setItens(seguinte)
    return true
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
