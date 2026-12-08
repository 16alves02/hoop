import "../styles/Privacidade.css"

function Privacidade() {
  return (
    // Serve para deixar claro que a HOOP é um projeto académico e não recolhe dados reais
    <div className="privacidade-page">
      <h1 className="privacidade-titulo">Política de Privacidade</h1>

      {/* Secção 1 - Explicação do propósito da HOOP */}
      <section className="privacidade-section">
        <h2>1. Sobre a HOOP</h2>
        <p>
          A HOOP é uma plataforma fictícia criada exclusivamente para fins académicos,
          focada no basquetebol e na simulação de uma experiência de e-commerce.
          Não representa uma loja real e não realiza qualquer tipo de transação comercial.
        </p>
      </section>

      {/* Secção 2 - Dados recolhidos (mínimos e locais) */}
      <section className="privacidade-section">
        <h2>2. Dados Recolhidos</h2>
        <p>
          A HOOP é um projeto académico sem backend próprio para gerir contas ou encomendas reais.
          Para manter funcionalidades demonstrativas, o navegador pode guardar o carrinho,
          os favoritos, uma sessão fictícia (nome, email e método de entrada) e o histórico de
          simulações de encomenda através do <strong>localStorage</strong>. Estes dados não são
          sincronizados entre dispositivos.
        </p>
      </section>

      {/* Secção 3 - Explicação do localStorage */}
      <section className="privacidade-section">
        <h2>3. Utilização do localStorage</h2>
        <p>
          O armazenamento local pode conter produtos e quantidades do carrinho, IDs e dados
          de catálogo dos favoritos, nome/email/provedor da sessão simulada e registos de
          encomendas simuladas (identificador, data, total, número de itens e estado). A
          persistência depende das definições do navegador; se o armazenamento estiver
          bloqueado, algumas alterações ficam apenas em memória durante a página aberta.
          Podes limpar estes dados nas definições do navegador.
        </p>
      </section>

      {/* Secção 4 - Cookies */}
      <section className="privacidade-section">
        <h2>4. Cookies</h2>
        <p>
          Este website não utiliza cookies de rastreamento, publicidade ou análise.
          Não existe qualquer recolha de dados para fins comerciais ou estatísticos.
        </p>
      </section>

      {/* Secção 5 - Segurança */}
      <section className="privacidade-section">
        <h2>5. Segurança</h2>
        <p>
          Apesar de ser um projeto académico, a HOOP segue boas práticas de desenvolvimento
          para garantir uma navegação estável e segura, sem recolha de dados sensíveis.
        </p>
      </section>

      {/* Secção 6 - Dados de checkout */}
      <section className="privacidade-section">
        <h2>6. Dados introduzidos no checkout</h2>
        <p>
          Os dados de entrega introduzidos no checkout são usados apenas durante a navegação
          da demonstração e não são guardados no localStorage nem enviados para um serviço
          de pagamento. Não introduzas dados reais de cartão ou de pagamento.
        </p>
      </section>

      {/* Secção 7 - Alterações futuras */}
      <section className="privacidade-section">
        <h2>7. Alterações a esta Política</h2>
        <p>
          Esta Política de Privacidade pode ser atualizada a qualquer momento para melhorar
          o projeto ou ajustar funcionalidades, sem aviso prévio.
        </p>
      </section>
    </div>
  )
}

export default Privacidade;