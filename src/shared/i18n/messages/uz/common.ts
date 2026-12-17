export const units = {
  million: "mln",
  billion: "mlrd",
  trillion: "trln",
  short: { ly: "y.y.", pc: "pk", au: "a.b." },
  long: { ly: "yorugʻlik yili", pc: "parsek", au: "a.b." },
};

export const time = {
  justNow: "Hozirgina",
  minutesAgo: (count: number) => `${count} daqiqa oldin`,
  hoursAgo: (count: number) => `${count} soat oldin`,
  daysAgo: (count: number) => `${count} kun oldin`,
};

/** Labels inside shared components. */
export const common = {
  close: "Yopish",
  details: "Batafsil",
  new: "YANGI",
  locked: "Yopiq",
  expandPanel: "Panelni yoyish",
  collapsePanel: "Panelni yigʻish",
  breadcrumb: "Sahifa yoʻli",
  pagination: "Sahifalar",
  previousPage: "Oldingi sahifa",
  nextPage: "Keyingi sahifa",
  page: (page: number) => `${page}-sahifa`,
  addFavourite: (name: string) => `${name}: sevimlilarga qoʻshish`,
  addDiscovery: (name: string) => `${name}: kashfiyotlarimga qoʻshish`,
  dismiss: "Xabarni yopish",
  notifications: "Xabarlar",
  retry3d: "3D koʻrinishni qayta yuklash",
  source: "Manba",
};

export const statuses = {
  visited: "Apparat yetib borgan",
  observed: "Teleskopda oʻrganilgan",
  active: "Faol tadqiqot",
  disputed: "Bahsli",
};

export const kinds = {
  galaxy: { one: "Galaktika", many: "Galaktikalar" },
  "star-system": { one: "Yulduz tizimi", many: "Yulduz tizimlari" },
  planet: { one: "Sayyora", many: "Sayyoralar" },
  exoplanet: { one: "Ekzosayyora", many: "Ekzosayyoralar" },
  moon: { one: "Yoʻldosh", many: "Yoʻldoshlar" },
  nebula: { one: "Tumanlik", many: "Tumanliklar" },
  anomaly: { one: "Anomaliya", many: "Anomaliyalar" },
  artifact: { one: "Artefakt", many: "Artefaktlar" },
};

export const achievements = {
  unlocked: "OCHILGAN",
  locked: "YOPIQ",
};
