export const landing = {
  mission: "Koinotdan jonli maʼlumotlar",
  signal: {
    timeline: "Relikt nurlanish tarixi",
    axis: "CHASTOTA, GGs",
    peak: (frequency: string) => `CHOʻQQI ${frequency} GGs`,
    chart: (temperature: string, frequency: string) =>
      `Harorati ${temperature} K boʻlgan qora jism spektri: yorqinlik ${frequency} GGs da eng yuqori.`,
  },
  map: {
    controls: "Xarita boshqaruvi",
    zoomIn: "Yaqinlashtirish",
    zoomOut: "Uzoqlashtirish",
    reset: "Barcha galaktikalar",
    routes: "Bogʻlovchi yoʻllar",
    grid: "Toʻr chiziqlar",
    fullscreen: "Toʻliq ekran",
    touchHint: "Sudrab aylantiring · bosib yaqinlashtiring",
    switcher: "Galaktikalar",
    details: "Galaktika sahifasi",
  },
  featured: {
    category: "Toifa",
    shown: (count: number) => `${count} ta kashfiyot koʻrsatilmoqda`,
  },
  instrument: {
    open: "Koinot xaritasini ochish",
    details: "Batafsil",
    locked: (name: string) => `QULFLANDI · ${name}`,
    reduced: "HARAKAT KAMAYTIRILGAN",
  },
  footer: {
    label: "Sahifa osti menyusi",
    explore: "Sayohat",
    knowledge: "Bilim",
    visitor: "Tadqiqotchi",
    home: "Quyosh tizimi",
    credits: "Rasm mualliflari",
  },
};
