export const notifications = {
  name: "Bildirishnomalar",
  unread: (count: number) => `Bildirishnomalar, ${count} ta yangi`,
  unreadItem: "Oʻqilmagan:",
  markAll: "Hammasini oʻqilgan deb belgilash",
  bulletins: {
    voyager: {
      title: "Voyager 1 bir yorugʻlik kuni masofasida",
      detail: "Radiosignal Yerdan unga 24 soatda yetib boradi.",
    },
    exoplanets: {
      title: (confirmed: string) => `${confirmed} ekzosayyora tasdiqlangan`,
      detail: (candidates: string) => `Yana ${candidates} nomzod tekshirilmoqda.`,
    },
    ulugbek: {
      title: "Ensiklopediyada: Mirzo Ulugʻbek",
      detail: "Samarqand rasadxonasi va 1 018 yulduz katalogi.",
    },
  },
  milestones: {
    firstSave: {
      title: "Toʻplamingiz ochildi",
      detail: "Birinchi obyekt kashfiyotlaringizda.",
    },
    fiveSaves: {
      title: "Toʻplamda besh obyekt",
      detail: "Ularni turi boʻyicha saralashingiz mumkin.",
    },
    threeArticles: {
      title: "Uchta maqola oʻqildi",
      detail: "Ular bilimlar xaritasida qanday bogʻlanganini koʻring.",
    },
    newIdentity: {
      title: "Tadqiqotchi kartangiz oʻzgardi",
      detail: "Uni profildan ulashing.",
    },
    achievement: (name: string) => `Yutuq: ${name}`,
  },
};
