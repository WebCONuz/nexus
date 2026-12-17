/**
 * Ensiklopediya maqolalari. Faktlar design/CONTENT_UZ.md dagi manbalardan olingan.
 * Imlo qoidalari uz.ts dagi bilan bir xil.
 */

const sources = {
  ulugbek: {
    label: "Ulugh Beg — Wikipedia",
    url: "https://en.wikipedia.org/wiki/Ulugh_Beg",
  },
  ulugbekCatalogue: {
    label: "Ulugh Beg star catalogue — Utrecht universiteti",
    url: "https://webspace.science.uu.nl/~gent0113/ulughbeg/ulughbeg_star_catalogue.htm",
  },
  cmb: {
    label: "Cosmic microwave background — Wikipedia",
    url: "https://en.wikipedia.org/wiki/Cosmic_microwave_background",
  },
  nobel1978: {
    label: "Nobel Prize 1978 — Arno Penzias",
    url: "https://www.nobelprize.org/prizes/physics/1978/penzias/",
  },
  voyager: {
    label: "NASA: Voyager 1 reaches one light-day",
    url: "https://nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth",
  },
  oumuamua: {
    label: "NASA: ʻOumuamua",
    url: "https://science.nasa.gov/solar-system/comets/oumuamua/",
  },
  cartwheel: {
    label: "Cartwheel Galaxy — Wikipedia",
    url: "https://en.wikipedia.org/wiki/Cartwheel_Galaxy",
  },
  ring: { label: "NGC 3132 — Wikipedia", url: "https://en.wikipedia.org/wiki/NGC_3132" },
  hudf: {
    label: "Hubble Ultra-Deep Field — Wikipedia",
    url: "https://en.wikipedia.org/wiki/Hubble_Ultra-Deep_Field",
  },
} as const;

export const articles = [
  {
    id: "mirzo-ulugbek",
    title: "Mirzo Ulugʻbek",
    subtitle: "Osmonni oʻlchagan hukmdor",
    category: "scientist",
    image: "ulugbek2",
    sections: [
      {
        title: "Samarqand rasadxonasi",
        body: "Mirzo Ulugʻbek (1394–1449) Samarqanddagi rasadxonani 1420-yillarda qurdirdi. Uning asosiy asbobi — radiusi ≈36 metr boʻlgan ulkan Faxriy sekstanti edi.",
      },
      {
        title: "Yulduzlar katalogi",
        body: "1437-yilda tuzilgan «Ziji jadidi Koʻragoniy» jadvallarida 1 018 ta yulduzning oʻrni koʻrsatilgan. Bu kuzatuvlar teleskopsiz, oddiy koʻz bilan qilingan.",
      },
      {
        title: "58 soniyalik xato",
        body: "Ulugʻbek yulduz yilini 365 kun 6 soat 10 daqiqa 8 soniya deb hisoblagan; xatosi bor-yoʻgʻi 58 soniya.",
      },
      {
        title: "Osmondagi nomi",
        body: "Uning nomi Oydagi krater (Ulugh Beigh) va 2439 Ulugbek asteroidiga berilgan.",
      },
    ],
    related: [
      { name: "Samarqand rasadxonasi", image: "ulugbek" },
      { name: "Oydagi Ulugʻbek krateri", image: "moon" },
      { name: "2439 Ulugbek asteroidi", image: "milkyband" },
    ],
    sources: [sources.ulugbek, sources.ulugbekCatalogue],
  },
  {
    id: "sayyorasimon-tumanlik",
    title: "Sayyorasimon tumanlik",
    subtitle: "Yulduzning soʻnggi nafasi",
    category: "phenomenon",
    image: "ring",
    sections: [
      {
        title: "Yulduz qobigʻini tashlaydi",
        body: "Quyoshga oʻxshash yulduzlar umrining oxirida tashqi qobiqlarini fazoga uloqtiradi. Markazda Yer kattaligidagi juda zich va issiq yadro — oq mitti qoladi.",
      },
      {
        title: "Nega «sayyorasimon»?",
        body: "Bu tumanliklarning sayyoraga aloqasi yoʻq, nomi tarixiy.",
      },
      {
        title: "Janubiy halqa",
        body: "Janubiy halqa tumanligi (NGC 3132) Yelkan turkumida, ≈2 000 yorugʻlik yili uzoqda. U 2022-yilda Uebb teleskopining ilk suratlaridan biri boʻldi.",
      },
    ],
    sources: [sources.ring],
  },
  {
    id: "ilk-yulduzlararo-mehmon",
    title: "ʻOumuamua — yulduzlararo mehmon",
    subtitle: "Boshqa yulduzdan kelgan birinchi jism",
    category: "body",
    image: "oum",
    sections: [
      {
        title: "Boshqa yulduzdan",
        body: "2017-yilda topilgan ʻOumuamua — boshqa yulduz tizimidan kelib, Quyosh tizimidan oʻtib ketayotgan birinchi maʼlum jism.",
      },
      {
        title: "Gʻaroyib shakl",
        body: "Uning uzunligi 400 m gacha, eniga nisbatan ≈10 baravar choʻziq. Tabiati haqida olimlar hozir ham bahslashadi.",
      },
    ],
    sources: [sources.oumuamua],
  },
  {
    id: "gildirak-toqnashuvi",
    title: "Gʻildirak toʻqnashuvi",
    subtitle: "Ikki galaktika oʻrtasidagi halokat",
    category: "event",
    image: "cartwheel",
    sections: [
      {
        title: "Oʻrtadan teshib oʻtgan galaktika",
        body: "200–300 mln yil oldin kichik galaktika kattarogʻining oʻrtasidan teshib oʻtgan. Natijada ulkan yulduzlar halqasi — Gʻildirak galaktikasi hosil boʻlgan.",
      },
      {
        title: "Bizni ham shu kutadi",
        body: "Taxminan 4,5 mlrd yildan keyin Andromeda Somon yoʻli bilan toʻqnashadi. Ikki galaktika birlashib, ulkan elliptik galaktika hosil qiladi.",
      },
    ],
    sources: [sources.cartwheel],
  },
  {
    id: "gravitatsion-linza",
    title: "Gravitatsion linza",
    subtitle: "Koinotning tabiiy teleskopi",
    category: "phenomenon",
    image: "unk",
    sections: [
      {
        title: "Egilgan yorugʻlik",
        body: "Massiv jismlar yonidan oʻtgan yorugʻlikni egadi va tabiiy teleskop vazifasini bajaradi. Ularning ortidagi uzoq galaktikalar kattalashib koʻrinadi.",
      },
      {
        title: "Eng uzoq galaktikalar sari",
        body: "Chuqur maydon suratlarida teleskop osmonning kichik boʻlagiga koʻp kun qaraydi. Hubble chuqur maydonidagi ≈10 000 galaktika Katta portlashdan 400–800 mln yil keyingi holatda koʻrinadi.",
      },
    ],
    sources: [sources.hudf],
  },
  {
    id: "relikt-nurlanish",
    title: "Relikt nurlanish",
    subtitle: "Koinotning eng qadimgi yorugʻligi",
    category: "event",
    image: "cmb",
    sections: [
      {
        title: "Antennadagi shovqin",
        body: "1964-yilda Arno Penzias va Robert Uilson Holmdel shox antennasi bilan radioshovqinni oʻlchashardi. Antennani qayerga qaratishmasin, bir xil zaif signal qolaverdi.",
      },
      {
        title: "Eng qadimgi nur",
        body: "Bu Katta portlashdan ≈380 ming yil oʻtib, koinot endigina shaffof boʻlgan paytda chiqqan yorugʻlik edi. Hozir uning harorati 2,725 K, choʻqqisi esa 160,2 GGs da.",
      },
      {
        title: "Ikkinchi qarash",
        body: "1992-yilda COBE yoʻldoshi nurlanishdagi mayda farqlarni — galaktikalar urugʻini topdi. 2013-yilda Planck teleskopi eng aniq xaritani eʼlon qildi.",
      },
    ],
    sources: [sources.cmb, sources.nobel1978],
  },
  {
    id: "katta-portlash",
    title: "Katta portlash",
    subtitle: "Hammasining boshlanishi",
    category: "phenomenon",
    image: "unk",
    sections: [
      {
        title: "Zich va issiq boshlanish",
        body: "Nazariyaga koʻra, koinot ≈13,8 mlrd yil oldin juda zich va issiq holatdan kengaya boshlagan.",
      },
      {
        title: "Qayerdan bilamiz?",
        body: "Eng kuchli dalillardan biri — butun koinotni toʻldirgan relikt nurlanish. U 1964-yilda tasodifan topilgan va kashfiyot uchun 1978-yilda fizika boʻyicha Nobel mukofoti berilgan.",
      },
    ],
    sources: [sources.cmb, sources.nobel1978],
  },
  {
    id: "hubble-teleskopi",
    title: "Hubble teleskopi",
    subtitle: "Yer orbitasidagi rasadxona",
    category: "telescope",
    image: "hubble",
    sections: [
      {
        title: "Atmosferadan yuqorida",
        body: "Hubble Yer atrofida ≈540 km balandlikdagi orbitada ishlaydi.",
      },
      {
        title: "11 kunlik surat",
        body: "2003–2004-yillarda teleskop osmonning 1/26 mln qismiga 11 kun qaradi. Suratda ≈10 000 galaktika chiqdi — bugun biz uni Hubble chuqur maydoni deymiz.",
      },
    ],
    sources: [sources.hudf],
  },
  {
    id: "oltin-plastinka",
    title: "Oltin plastinka",
    subtitle: "Insoniyatning koinotga maktubi",
    category: "spacecraft",
    image: "voyager",
    sections: [
      {
        title: "Plastinkada nima bor?",
        body: "Voyager 1 bortidagi plastinkaga 115 ta rasm, Yer tovushlari va 55 tildagi salom yozilgan.",
      },
      {
        title: "Qayergacha yetdi?",
        body: "Voyager 1 1977-yilda uchirilgan, 2012-yildan beri yulduzlararo fazoda. 2026-yil 18-noyabrda u Yerdan 1 yorugʻlik kuni — 25,9 mlrd km uzoqlikka yetdi.",
      },
    ],
    sources: [sources.voyager],
  },
  {
    id: "holmdel-antennasi",
    title: "Holmdel antennasi",
    subtitle: "Katta portlashni eshitgan asbob",
    category: "telescope",
    image: "horn",
    sections: [
      {
        title: "Shox shaklidagi antenna",
        body: "Arno Penzias va Robert Uilson 1964-yilda aynan shu antennada tushunarsiz 3,5 K «shovqin»ni qayd etdi. Bu relikt nurlanish boʻlib chiqdi.",
      },
    ],
    sources: [sources.nobel1978, sources.cmb],
  },
] as const;

/** Har bir bogʻlanish bir marta yoziladi. */
export const knowledgeGraph = {
  "katta-portlash": ["relikt-nurlanish", "somon-yoli", "hubble-teleskopi"],
  "relikt-nurlanish": ["holmdel-antennasi", "oltin-plastinka"],
  "somon-yoli": ["yer", "sagittarius-a", "andromeda", "mirzo-ulugbek", "oltin-plastinka"],
  yer: ["oy", "mirzo-ulugbek", "venera", "oltin-plastinka"],
  oy: ["mirzo-ulugbek"],
  "sagittarius-a": ["messier-87"],
  "hubble-teleskopi": ["janubiy-halqa"],
  neptun: ["yer", "hubble-teleskopi"],
  oumuamua: ["yer", "hubble-teleskopi"],
} as const;

/** CONTENT_UZ.md oxiridagi roʻyxat. */
export const sourceGroups = [
  {
    title: "Quyosh tizimi va Yer",
    links: [
      [
        "NASA Planetary Fact Sheet",
        "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
        "Sayyoralar koʻrsatkichlari",
      ],
      [
        "NASA: Earth Facts",
        "https://science.nasa.gov/earth/facts/",
        "Okean ulushi, oʻq ogʻishi, Oy masofasi",
      ],
      [
        "Atmosphere of Earth — Wikipedia",
        "https://en.wikipedia.org/wiki/Atmosphere_of_Earth",
        "Havo tarkibi",
      ],
      [
        "NOAA GML: Mauna Loa CO₂ annual mean",
        "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt",
        "CO₂ qatori",
      ],
      [
        "Statista: 2024 global annual CO₂",
        "https://www.statista.com/statistics/1091999/atmospheric-concentration-of-co2-historic",
        "CO₂ qatori",
      ],
      [
        "NASA: Global Temperature",
        "https://science.nasa.gov/earth/explore/earth-indicators/global-temperature/",
        "2025-yil anomaliyasi",
      ],
      [
        "NASA: ʻOumuamua",
        "https://science.nasa.gov/solar-system/comets/oumuamua/",
        "Yulduzlararo jism",
      ],
      [
        "NASA: Voyager 1 reaches one light-day",
        "https://nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth",
        "2026-yil 18-noyabr",
      ],
    ],
  },
  {
    title: "Galaktikalar va qora tuynuklar",
    links: [
      ["Milky Way — Wikipedia", "https://en.wikipedia.org/wiki/Milky_Way", "Somon yoʻli"],
      [
        "Andromeda Galaxy — Wikipedia",
        "https://en.wikipedia.org/wiki/Andromeda_Galaxy",
        "Andromeda",
      ],
      [
        "Space.com: Andromeda Galaxy",
        "https://space.com/15590-andromeda-galaxy-m31.html",
        "Andromeda, toʻqnashuv",
      ],
      ["Messier 87 — Wikipedia", "https://en.wikipedia.org/wiki/Messier_87", "M87 va M87*"],
      [
        "BU: First image of Sagittarius A*",
        "https://www.bu.edu/articles/2022/first-black-hole-image-from-milky-way",
        "Sagittarius A*",
      ],
      [
        "Hubble Ultra-Deep Field — Wikipedia",
        "https://en.wikipedia.org/wiki/Hubble_Ultra-Deep_Field",
        "Uzoq koinot",
      ],
      [
        "Cartwheel Galaxy — Wikipedia",
        "https://en.wikipedia.org/wiki/Cartwheel_Galaxy",
        "Gʻildirak galaktikasi",
      ],
    ],
  },
  {
    title: "Ekzosayyoralar, tumanliklar va teleskoplar",
    links: [
      [
        "NASA Exoplanet Archive News 2026",
        "https://exoplanetarchive.ipac.caltech.edu/docs/exonews_archive.html",
        "6 445 ta ekzosayyora",
      ],
      [
        "HD 85512 b — Wikipedia",
        "https://en.wikipedia.org/wiki/HD_85512_b",
        "Bosh sahifadagi ekzosayyora",
      ],
      ["ESO eso1134", "https://eso.org/public/news/eso1134/", "Bosh sahifadagi ekzosayyora"],
      ["WASP-19b — Wikipedia", "https://en.wikipedia.org/wiki/WASP-19b", "WASP-19b"],
      ["Orion Nebula — Wikipedia", "https://en.wikipedia.org/wiki/Orion_Nebula", "Orion tumanligi"],
      [
        "Pillars of Creation — Wikipedia",
        "https://en.wikipedia.org/wiki/Pillars_of_Creation",
        "Yaratilish ustunlari",
      ],
      ["NGC 3132 — Wikipedia", "https://en.wikipedia.org/wiki/NGC_3132", "Janubiy halqa tumanligi"],
      [
        "James Webb Space Telescope — Wikipedia",
        "https://en.wikipedia.org/wiki/James_Webb_Space_Telescope",
        "Jeyms Uebb teleskopi",
      ],
    ],
  },
  {
    title: "Koinot tarixi va Ulugʻbek",
    links: [
      [
        "Cosmic microwave background — Wikipedia",
        "https://en.wikipedia.org/wiki/Cosmic_microwave_background",
        "Relikt nurlanish",
      ],
      [
        "Nobel Prize 1978",
        "https://www.nobelprize.org/prizes/physics/1978/penzias/",
        "Relikt nurlanish",
      ],
      ["Ulugh Beg — Wikipedia", "https://en.wikipedia.org/wiki/Ulugh_Beg", "Mirzo Ulugʻbek"],
      [
        "Ulugh Beg star catalogue (Utrecht)",
        "https://webspace.science.uu.nl/~gent0113/ulughbeg/ulughbeg_star_catalogue.htm",
        "Yulduzlar katalogi",
      ],
      [
        "Arxiv.uz: Galaktika",
        "https://arxiv.uz/uz/documents/slaydlar/astronomiya/galaktika-8",
        "Oʻzbekcha atamalar",
      ],
      [
        "Kun.uz: eng yaqin 5 ta galaktika",
        "https://kun.uz/news/2026/05/26/somon-yoliga-eng-yaqin-5-ta-galaktika-64118f",
        "«Somon yoʻli» nomining kelib chiqishi",
      ],
    ],
  },
] as const;
