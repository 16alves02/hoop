# Imagens órfãs - decisão e destino (2026-12-08)

Auditoria de referências em `src/`, `index.html` e `README.md`: 77 ficheiros em `public/img` sem qualquer referência no código. Decisão aplicada:

## Removidos (44 ficheiros)

- **36 singles FPB** (`Calção/Camisola ... - 1..3.png` em homem/mulher/criança, kits principal e alternativo): cópias byte a byte das imagens já usadas pelos produtos "Equipamento" correspondentes. Remoção sem perda de conteúdo.
- **8 vídeos de produto** (`.webm`: Dame X, Harden Vol. 9, Tatum 3, Kobe IX x2, LeBron 23, LaMelo MB.05, Curry Series 7): a aplicação não tem suporte a vídeo nas páginas de produto. Removidos do deploy; continuam recuperáveis no histórico Git se um dia houver suporte a vídeo.

## Movidos para `assets-nao-usados/` (29 ficheiros)

Conjuntos completos de imagens de produtos que parecem omissões do catálogo. Saem de `public/` (deixam de ir para o deploy) mas ficam versionados para catalogação futura, sem inventar preços nem dados:

- Anta Hela Style Roots rosa (6 imagens)
- New Balance 480 v1 branco (5) e 550 White/Sea Salt (6)
- LeBron James Cleveland Cavaliers 2015-16 Navy Alternate Swingman (5)
- Wilson Evolution e Reaction Pro - bolas (5)
- Jordan Fly Sleeve (1) e Mochila Nike Varsity Elite vista 10 (1)

Para catalogar qualquer um: mover as imagens de volta para `public/img/...`, criar a entrada em `src/data/produtos.json` com dados reais e confirmar com os testes de integridade do catálogo.

## Mantidos em `public/img`

- `Logo-HOOP.png` - referenciado em `src/styles/Home.css` via Netlify Image CDN.
- `screenshots/*.PNG` - usados no README.
