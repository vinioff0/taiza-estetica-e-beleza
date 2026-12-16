export const LINKS = {
  whatsapp: "https://wa.me/5548999260613?text=" + encodeURIComponent("Olá Taiza! Vim pelo site e gostaria de tirar uma dúvida."),
  whatsappDisplay: "(48) 99926-0613",
  instagram: "https://www.instagram.com/taiza.esteticaebeleza/",
  instagramHandle: "@taiza.esteticaebeleza",
  googleReviews: "https://maps.app.goo.gl/TvfPv3ZQJeQJRktx5",
  maryKay: "https://lojaconsultora.marykay.com.br/taiza-ferreira-da-silva/zlZMWMXWEX2k",
  address: "R. Nossa Sra. do Rosário, 1080 – Jardim Atlântico, Florianópolis – SC, 88095-250",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("R. Nossa Sra. do Rosário, 1080 - Jardim Atlântico, Florianópolis - SC, 88095-250"),
  mapEmbed:
    "https://www.google.com/maps?q=" +
    encodeURIComponent("R. Nossa Sra. do Rosário, 1080 - Jardim Atlântico, Florianópolis - SC, 88095-250") +
    "&z=16&output=embed",
};

export const NAV = [
  { href: "#servicos", label: "Serviços" },
  { href: "#sobre", label: "Sobre" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "/agendar/", label: "Agendar" },
  { href: "#contato", label: "Contato" },
];

/** Monta URL do Unsplash otimizada + srcset. Troque pelas fotos reais em /public quando chegarem. */
export function unsplash(id, { w = 800, h, q = 72 } = {}) {
  const base = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=${q}`;
  const size = (width) => `${base}&w=${width}${h ? `&h=${Math.round((h / w) * width)}` : ""}`;
  return {
    src: size(w),
    srcSet: [0.5, 1, 1.5, 2].map((f) => `${size(Math.round(w * f))} ${Math.round(w * f)}w`).join(", "),
  };
}

export const PHOTOS = {
  hero: "1610992015762-45dca7fa3a85",
  nails: "1612887390768-fb02affea7a6",
  nails2: "1522337660859-02fbefca4702",
  nails3: "1643648854897-7b5845b4c04c",
  feet: "1519415510236-718bdfcd89c8",
  massage: "1519824145371-296894a0daa9",
  facial: "1570172619644-dfd03ed5d881",
  makeup: "1487412947147-5cebf100ffc2",
  brushes: "1515688594390-b649af70d282",
  bath: "1785365801490-6ffde36bd1fe",
  towels: "1787074614697-dadf1123b83f",
  salon: "1707930897652-6ed8e2c33d99",
  hair: "1580618672591-eb180b1a973f",
};
