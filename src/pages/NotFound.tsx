import { Link } from "react-router-dom";
import "../styles/NotFound.css";

function NotFound() {

  return (
    <section className="not-found-page" aria-labelledby="not-found-title">
      <div className="not-found-card">
        <svg className="not-found-campo" viewBox="0 0 320 420" aria-hidden="true" focusable="false">
          <rect x="8" y="8" width="304" height="404" rx="16" fill="none" stroke="currentColor" strokeWidth="2" />
          <line x1="8" y1="210" x2="312" y2="210" stroke="currentColor" strokeWidth="2" />
          <circle cx="160" cy="210" r="52" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="105" y="8" width="110" height="120" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="160" cy="72" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="105" y="292" width="110" height="120" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="160" cy="348" r="16" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <p className="not-found-kicker">HOOP / SYSTEM RESPONSE</p>
        <p className="not-found-code" aria-hidden="true">404</p>
        <p className="not-found-label">PÁGINA NÃO ENCONTRADA</p>
        <h1 id="not-found-title">Este endereço ficou fora de jogo.</h1>
        <p className="not-found-message">
          A página pode ter sido movida ou o endereço pode estar incorreto.
          Volta à loja para continuares a explorar a coleção.
        </p>
        <div className="not-found-actions">
          <Link className="not-found-button not-found-button-primary" to="/">
            Voltar à loja
            <span className="not-found-cta-seta" aria-hidden="true">→</span>
          </Link>
          <Link className="not-found-button" to="/produtos">
            Explorar produtos
            <span className="not-found-cta-seta not-found-cta-seta-clara" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
