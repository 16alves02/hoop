import { useState } from "react"
import "../styles/FAQ.css"

interface Pergunta {
  pergunta: string
  resposta: string
}
const perguntas: Pergunta[] = [
  {
    pergunta: "Os produtos apresentados são exemplos reais?",
    resposta:
      "O catálogo apresenta artigos e marcas de basquetebol para demonstrar uma experiência de e-commerce. A HOOP é um projeto académico: não vende produtos, não confirma autenticidade nem garante disponibilidade."
  },
  {
    pergunta: "A HOOP envia encomendas reais?",
    resposta:
      "Ainda não. A HOOP é um projeto académico e não processa envios reais. Todo o processo de compra, pagamento e entrega é simulado apenas para demonstração."
  },
  {
    pergunta: "O registo e o login criam uma conta real?",
    resposta:
      "Não. O login e o registo são simulações locais para permitir navegar pelo perfil e pelo checkout. Não existe autenticação real e a HOOP não pede nem guarda palavras-passe."
  },
  {
    pergunta: "Como é que o carrinho de compras funciona?",
    resposta:
      "Quando o armazenamento local do navegador está disponível, o carrinho é guardado neste dispositivo e pode manter-se após fechares ou atualizares o site. Se o armazenamento estiver bloqueado ou for limpo, os itens podem não persistir; nesse caso, a app avisa-te e mantém o carrinho apenas enquanto a página estiver aberta."
  },
  {
    pergunta: "Posso mesmo finalizar uma compra?",
    resposta:
      "Podes simular todo o processo, mas nenhum pagamento real é efetuado. O checkout serve apenas para mostrar como funcionaria numa loja verdadeira."
  },
  {
    pergunta: "Consigo alterar quantidades ou remover produtos?",
    resposta:
      "Sim. Podes aumentar, diminuir ou remover produtos no carrinho. A persistência das alterações depende de o navegador permitir o armazenamento local. O processo continua a ser apenas uma simulação, sem transações reais."
  },
  {
    pergunta: "A HOOP é uma loja oficial?",
    resposta:
      "Não. A HOOP é um projeto académico dedicado ao basquetebol, criado para treinar desenvolvimento web e design de e-commerce. Não representa nenhuma marca ou entidade oficial."
  }
]

function FAQ() {
  // Estado simples para controlar qual pergunta está aberta
  const [ativa, setAtiva] = useState<number | null>(null)

  // Abre/fecha a pergunta clicada
  const togglePergunta = (index: number) => {
    setAtiva(ativa === index ? null : index)
  }

  return (
    <div className="faq-page">
      <h1 className="faq-titulo">Perguntas Frequentes (FAQ)</h1>

      <div className="faq-lista">
        {perguntas.map((item, index) => (
          <div key={index} className="faq-item">

            {/* Botão da pergunta */}
            <h2 className="faq-pergunta-titulo">
            <button
              type="button"
              id={`faq-question-${index}`}
              className="faq-pergunta"
              aria-expanded={ativa === index}
              aria-controls={`faq-answer-${index}`}
              onClick={() => togglePergunta(index)}
            >
              {item.pergunta}
              <span className="faq-icon" aria-hidden="true">
                {ativa === index ? "-" : "+"}
              </span>
            </button>
            </h2>

            {/* Resposta só aparece se a pergunta estiver ativa */}
            <div
              id={`faq-answer-${index}`}
              className="faq-resposta"
              role="region"
              aria-labelledby={`faq-question-${index}`}
              hidden={ativa !== index}
            >
                <p>{item.resposta}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FAQ;