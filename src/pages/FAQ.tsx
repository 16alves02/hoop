import { useState } from "react"
import "../styles/FAQ.css"
import { perguntas } from "../data/faq"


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