export const starSystem = {
  home: "Biz shu yerdamiz · Orion qoʻli",
  summary: (planetCount: number, habitableCount: number) =>
    `${planetCount} ta sayyora, ulardan ${habitableCount} tasi yashash mumkin boʻlgan zonada.`,
  /** For the system with a page of its own. */
  lead: "Quyosh va uning atrofida aylanadigan 8 sayyora. Orbitalar va oʻlchamlar sxematik: haqiqiy masshtabda sayyoralar koʻrinmay qolar edi.",
  openInUniverse: "Koinotda koʻrsatish",
  model: (name: string) => `${name}: 3D model`,
  drag: "Aylantirish uchun sudrang · sayyorani tanlang",
  /** Phones: the inner planets first, the others after a swipe. */
  range: {
    label: "Koʻrinadigan orbitalar",
    inner: "Ichki beshta sayyora",
    all: "Sakkizta sayyora",
    swipe: "Qolgan sayyoralar uchun suring",
  },
  planets: (name: string) => `${name} sayyoralari`,
  all: "Hammasi",
  wholeSystem: "Butun tizim",
  facts: {
    orbit: "Quyoshgacha",
    year: "Bir yili",
    diameter: "Diametri",
    temperature: "Oʻrtacha harorat",
    moons: "Yoʻldoshlari",
    days: "kun",
  },
  explorePlanet: "Sayyora sahifasi",
  locate: "Koinotda",
  objects: { overline: "TIZIM OBYEKTLARI", title: (name: string) => `${name} olamlari` },
  timeline: { overline: "KASHFIYOTLAR TARIXI", title: "Tizim qanday kashf etilgan" },
};
