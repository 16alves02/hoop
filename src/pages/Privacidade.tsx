import "../styles/Privacidade.css"

function Privacidade() {
  return (
    // Explica os dados usados localmente e as limitações da demonstração.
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
        <h2>2. Dados utilizados</h2>
        <p>
          A HOOP é um projeto académico sem backend próprio para gerir contas ou encomendas reais.
          Para as funcionalidades demonstrativas, o navegador pode guardar o carrinho, os
          favoritos e uma sessão fictícia (nome, email e método de entrada) através do
          <strong> localStorage</strong>. O histórico de simulações também é guardado localmente
          e associado ao email da sessão. Estes dados não são sincronizados entre dispositivos.
        </p>
      </section>

      {/* Secção 3 - Explicação do localStorage */}
      <section className="privacidade-section">
        <h2>3. Utilização do localStorage</h2>
        <p>
          O armazenamento local pode conter apenas o identificador, a quantidade e o tamanho
          dos produtos do carrinho, os identificadores dos favoritos, nome/email/provedor da
          sessão simulada e registos de encomendas simuladas (identificador, data, total,
          número de itens e estado). O email normalizado também faz parte da chave usada para
          separar o histórico de cada sessão. A morada, cidade, código postal e telefone
          introduzidos no checkout não são escritos no localStorage. Ao terminar a sessão, o
          carrinho e os favoritos são limpos; o histórico de simulações permanece associado
          ao email da sessão. A persistência depende das definições do navegador; se o
          armazenamento estiver bloqueado, algumas alterações ficam apenas em memória durante
          a página aberta. Podes limpar estes dados nas definições do navegador.
        </p>
      </section>

      {/* Secção 4 - Cookies */}
      <section className="privacidade-section">
        <h2>4. Cookies e análise</h2>
        <p>
          A aplicação HOOP não implementa cookies próprios de rastreamento, publicidade ou
          análise, nem integra ferramentas de analytics. Esta descrição refere-se ao código
          da aplicação e não abrange o eventual tratamento técnico de dados de acesso pelo
          fornecedor de alojamento, que deve ser consultado nas respetivas políticas.
        </p>
      </section>

      {/* Secção 5 - Segurança */}
      <section className="privacidade-section">
        <h2>5. Segurança e utilização responsável</h2>
        <p>
          O localStorage é um mecanismo de armazenamento do navegador, não um cofre seguro
          nem um sistema de autenticação. A sessão é fictícia e não protege os dados como uma
          conta real. Usa apenas dados de exemplo e não introduzas informação pessoal ou
          financeira verdadeira nesta demonstração.
        </p>
      </section>

      {/* Secção 6 - Dados introduzidos no checkout */}
      <section className="privacidade-section">
        <h2>6. Dados introduzidos no checkout</h2>
        <p>
          A morada, cidade, código postal e telefone são mantidos temporariamente no estado
          da aplicação, no estado de navegação entre as etapas do checkout e num rascunho na
          sessão deste separador (sessionStorage), para permitir regressar ao formulário com
          o botão Voltar do navegador. Esse rascunho é removido ao concluir a simulação, ao
          terminar a sessão ou ao fechar o separador. Não são escritos no localStorage nem
          enviados para serviços
          de entrega ou pagamento. Os campos de cartão, validade, CVV e MB WAY são apenas
          demonstrativos e não devem receber dados reais; a aplicação não os envia a um
          processador de pagamentos. O email da sessão continua a ser guardado conforme
          descrito nas secções anteriores.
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