export interface FeaturedProduct {
  id: number
  nome: string
  jogador?: string
  equipa?: string
  preco: number
  imagem: string
}

// Fixed homepage selection. The complete catalogue stays in the lazy product routes.
export const featuredProducts: FeaturedProduct[] = [
  {
    id: 2,
    nome: "Michael Jordan Chicago Bulls 1985-86 Rookie Authentic Jersey",
    jogador: "Michael Jordan",
    equipa: "Chicago Bulls",
    preco: 349.99,
    imagem: "/img/mitchell-and-ness/camisolas/jordan/Michael Jordan Chicago Bulls 1985-86 Red Authentic Jersey - 1.avif",
  },
  {
    id: 5,
    nome: "Kevin Durant Seattle SuperSonics 2007-08 Authentic Jersey",
    jogador: "Kevin Durant",
    equipa: "Seattle SuperSonics",
    preco: 329.99,
    imagem: "/img/mitchell-and-ness/camisolas/kd/Kevin Durant Seattle SuperSonics 2007-08 White Authentic Jersey - 1.avif",
  },
  {
    id: 6,
    nome: "LeBron James Cleveland Cavaliers 2008-09 Authentic Jersey",
    jogador: "LeBron James",
    equipa: "Cleveland Cavaliers",
    preco: 329.99,
    imagem: "/img/mitchell-and-ness/camisolas/lebron/LeBron James Cleveland Cavaliers 2008-09 Navy Authentic Jersey - 1.jpg",
  },
  {
    id: 7,
    nome: "Vince Carter Toronto Raptors 1998-99 Authentic Jersey",
    jogador: "Vince Carter",
    equipa: "Toronto Raptors",
    preco: 329.99,
    imagem: "/img/mitchell-and-ness/camisolas/vince-carter/Vince Carter Toronto Raptors 1998-99 Purple Authentic Jersey - 1.avif",
  },
  {
    id: 1,
    nome: "Allen Iverson Philadelphia 76ers 2000 All-Star Authentic Jersey",
    jogador: "Allen Iverson",
    equipa: "Philadelphia 76ers",
    preco: 319.99,
    imagem: "/img/mitchell-and-ness/camisolas/ai/Allen Iverson Philadelphia 76ers White 2000 NBA All-Star Game Authentic Jersey - 1.avif",
  },
  {
    id: 3,
    nome: "Dwyane Wade Miami Heat 2005-06 Authentic Jersey",
    jogador: "Dwyane Wade",
    equipa: "Miami Heat",
    preco: 299.99,
    imagem: "/img/mitchell-and-ness/camisolas/dwade/Dwyane Wade Miami Heat 2005-06 Red Authentic Player Jersey - 1.avif",
  },
]
