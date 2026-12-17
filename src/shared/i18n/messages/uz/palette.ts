export const palette = {
  description:
    "Obyekt yoki maqola nomini yozing. Yoʻnalish tugmalari tanlaydi, Enter ochadi, Tab natijalarni turi boʻyicha saralaydi.",
  results: "NATIJALAR",
  all: "Barchasi",
  articles: "Maqolalar",
  filter: "Natijalar turi",
  empty: (query: string) => `«${query}» topilmadi. «Andromeda» yoki «M31» deb koʻring.`,
  destinations: {
    universe: { title: "Koinotni ochish", hint: "3D xaritaga oʻtish" },
    discoveries: { title: "Kashfiyotlarim", hint: "Saqlangan obyektlar" },
    encyclopedia: { title: "Ensiklopediya", hint: "Maqolalar va bilimlar xaritasi" },
  },
};
