export const languages = ["en", "uz"] as const;
export type Language = (typeof languages)[number];

/** Each language by its own name. */
export const languageNames: Record<Language, string> = { en: "English", uz: "Oʻzbekcha" };

/**
 * Translations by their English text, so the source stays readable. Only the interface is in here.
 * The archive, its objects and its history are written in English.
 */
const uzbek = {
  // Navigation
  Main: "Asosiy",
  Tabs: "Boʻlimlar",
  Universe: "Koinot",
  Explore: "Izlash",
  Codex: "Kodeks",
  Discoveries: "Kashfiyotlar",
  Saved: "Saqlangan",
  Profile: "Profil",
  "Search the universe": "Koinotdan qidirish",
  Notifications: "Bildirishnomalar",
  new: "yangi",
  "Mark all as read": "Hammasini oʻqilgan deb belgilash",

  // Settings
  Settings: "Sozlamalar",
  "Tune your instrument.": "Asbobingizni sozlang.",
  "Interface preferences": "Interfeys",
  "Language, units, labels and panels.": "Til, birliklar, yorliqlar va panellar.",
  Language: "Til",
  "Menus, profile and settings. The archive itself is in English.":
    "Menyular, profil va sozlamalar. Arxivning oʻzi ingliz tilida.",
  Units: "Birliklar",
  "Lengths and temperatures in readings and charts.":
    "Oʻlchov va grafiklardagi uzunlik hamda harorat.",
  Metric: "Metrik",
  Imperial: "Imperial",
  "Object labels": "Obyekt yorliqlari",
  "When names appear next to objects in the universe.": "Koinotda obyekt nomi qachon koʻrinishi.",
  Off: "Yoʻq",
  Hover: "Ustiga borganda",
  Always: "Doim",
  "HUD opacity": "HUD zichligi",
  "How solid the panels over the universe are.": "Koinot ustidagi panellar qanchalik zich.",
  "Display settings": "Tasvir sozlamalari",
  "Rendering quality of the 3D universe.": "3D koinotning tasvir sifati.",
  "Render quality": "Tasvir sifati",
  "Higher tiers add detail, resolution and bloom.":
    "Yuqori darajalarda detal, aniqlik va yorugʻlik jilosi ortadi.",
  Low: "Past",
  Medium: "Oʻrta",
  High: "Yuqori",
  Ultra: "Ultra",
  "Star density": "Yulduzlar zichligi",
  "Instanced stars rendered in the background field.": "Fonda chiziladigan yulduzlar soni.",
  "Camera controls": "Kamera boshqaruvi",
  "Dragging planets, systems and the universe.": "Sayyora, tizim va koinotni sudrab aylantirish.",
  "Drag speed": "Sudrash tezligi",
  "How far the view turns for the same movement.":
    "Bir xil harakatda koʻrinish qanchalik burilishi.",
  "Invert drag": "Teskari sudrash",
  "Moves the camera instead of the object under it.": "Obyektni emas, kamerani harakatlantiradi.",
  "Animation intensity": "Animatsiya kuchi",
  "How much the camera and interface move.": "Kamera va interfeys qanchalik harakatlanadi.",
  "Motion level": "Harakat darajasi",
  "Cinematic flights, parallax and micro-interactions.":
    "Kinematografik parvozlar, parallaks va mayda effektlar.",
  Minimal: "Minimal",
  Balanced: "Oʻrtacha",
  Cinematic: "Kino",
  "Reduced motion": "Kamaytirilgan harakat",
  "Accessibility · follows your system preference by default.":
    "Qulaylik · odatda tizim sozlamasiga ergashadi.",
  "Follow system setting": "Tizim sozlamasiga ergashish",
  "prefers-reduced-motion is respected automatically.":
    "prefers-reduced-motion avtomatik hisobga olinadi.",
  "Reduce motion": "Harakatni kamaytirish",
  "Replaces camera flights with cross-fades and stops auto-rotation.":
    "Kamera parvozlari oʻrniga silliq almashinuv, avtomatik aylanish toʻxtaydi.",
  "Sound settings": "Tovush sozlamalari",
  "Ambient soundscape and interface feedback.": "Fon ohangi va interfeys tovushlari.",
  "Master volume": "Umumiy balandlik",
  "Ambient soundscape": "Fon ohangi",
  "Deep-space drones that react to your location.":
    "Joylashuvingizga qarab oʻzgaradigan koinot ohangi.",
  "Interface sounds": "Interfeys tovushlari",
  "Subtle clicks for selection and saving.": "Tanlash va saqlashda yengil chertki.",
  "Changes apply at once and are stored on this device.":
    "Oʻzgarishlar darhol qoʻllanadi va shu qurilmada saqlanadi.",
  "Restore defaults": "Asliga qaytarish",
  "Live preview": "Jonli koʻrinish",
  "Drag the planet to try the camera.": "Kamerani sinash uchun sayyorani sudrang.",
  "Motion is reduced, so the preview is a still image.":
    "Harakat kamaytirilgan, shuning uchun koʻrinish harakatsiz.",
  Diameter: "Diametr",
  Temperature: "Harorat",
  Stars: "Yulduzlar",
  "Quick settings": "Tezkor sozlamalar",
  "All settings": "Barcha sozlamalar",

  // Profile
  Rank: "Daraja",
  "Joined cycle": "Qoʻshilgan sikl",
  "Edit profile": "Profilni tahrirlash",
  "Share card": "Kartani ulashish",
  Statistics: "Statistika",
  "Total discoveries": "Jami kashfiyotlar",
  "Exploration time": "Tadqiqot vaqti",
  "Visited galaxies": "Borilgan galaktikalar",
  "Completed missions": "Bajarilgan missiyalar",
  Achievements: "Yutuqlar",
  Collection: "Toʻplam",
  Activity: "Faoliyat",
  "Recent activity": "Soʻnggi faoliyat",
  Preferences: "Afzalliklar",
  Name: "Ism",
  "2 to 24 characters.": "2 tadan 24 tagacha belgi.",
  Motto: "Shior",
  "Optional, up to 80 characters.": "Ixtiyoriy, 80 tagacha belgi.",
  Portrait: "Portret",
  Cancel: "Bekor qilish",
  "Save changes": "Saqlash",
  "Profile updated": "Profil yangilandi",
  "Your Explorer card, ready to send.": "Tadqiqotchi kartangiz yuborishga tayyor.",
  "Download PNG": "PNG yuklab olish",
  Share: "Ulashish",
  "The card could not be shared": "Kartani ulashib boʻlmadi",
} as const;

export type Message = keyof typeof uzbek;

export const translate = (message: Message, language: Language): string =>
  language === "uz" ? uzbek[message] : message;
