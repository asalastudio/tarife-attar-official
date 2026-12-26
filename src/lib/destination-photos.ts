// Focal points are percentages on the vertical axis of the original photograph.
interface DestinationPhoto {
  coordinates: string;
  file: string;
  author: string;
  alt: string;
  license: string;
  focus: number;
}

export const destinationPhotos: Readonly<Record<string, DestinationPhoto>> = {
  "aden": {
    "alt": "A car passes beneath the projecting wooden balconies of Aden.",
    "author": "Jialiang Gao · www.peace-on-earth.org",
    "coordinates": "12.7797° N, 45.0365° E",
    "file": "Street_Scene_Aden_Yemen.jpg",
    "focus": 99,
    "license": "by-sa/3.0"
  },
  "astoria": {
    "alt": "The red Astoria trolley crosses a wooden trestle along the Columbia River.",
    "author": "Steve Morgan",
    "coordinates": "46.1879° N, 123.8313° W",
    "file": "Astoria_Riverfront_Trolley_on_trestle_west_of_2nd_Street-crop.jpg",
    "focus": 72,
    "license": "by-sa/3.0"
  },
  "bahia": {
    "alt": "Late light catches the façades above a cobbled square in Pelourinho, Salvador.",
    "author": "Ciroamado",
    "coordinates": "12.9714° S, 38.5014° W",
    "file": "Pelourinho_-_Igreja_Rosario_dos_Pretos.jpg",
    "focus": 26,
    "license": "by-sa/4.0"
  },
  "bahrain": {
    "alt": "A street lamp glows beside a mosque on the Pearling Path in Muharraq.",
    "author": "Kim Kash",
    "coordinates": "26.2041° N, 50.5515° E",
    "file": "Bahrain%27s_Pearling_Pathway_%2818640000885%29.jpg",
    "focus": 42,
    "license": "by-sa/2.0"
  },
  "beirut": {
    "alt": "The sun sets beside the silhouettes of the Raouché rocks in Beirut.",
    "author": "upyernoz",
    "coordinates": "33.8938° N, 35.5018° E",
    "file": "Pigeon_Rocks_Sunset_%2848707394%29.jpg",
    "focus": 43,
    "license": "by/2.0"
  },
  "big-sur": {
    "alt": "The Big Sur coast looking south towards McWay Rocks.",
    "author": "Diliff",
    "coordinates": "36.2704° N, 121.8081° W",
    "file": "Central_Californian_Coastline,_Big_Sur_-_May_2013.jpg",
    "focus": 50,
    "license": "by-sa/3.0"
  },
  "carmel": {
    "alt": "Waves break along the sand at Carmel Beach below a line of cypress trees.",
    "author": "Ariel E Barry",
    "coordinates": "36.5552° N, 121.9233° W",
    "file": "Carmel_Beach_May_2013_%28cropped%29.JPG",
    "focus": 56,
    "license": "by-sa/3.0"
  },
  "damascus": {
    "alt": "Pedestrians pass the stone market hall and a rose mural in Isparta.",
    "author": "Dosseman",
    "coordinates": "37.7556° N, 30.5566° E",
    "file": "Isparta_Firdevs_Bey_Bedesteni_2465.jpg",
    "focus": 65,
    "license": "by-sa/4.0"
  },
  "granada": {
    "alt": "The Albaicín rooftops seen from the Alhambra in Granada.",
    "author": "Mihael Grmek",
    "coordinates": "37.1773° N, 3.5986° W",
    "file": "Granada_02.jpg",
    "focus": 50,
    "license": "by-sa/3.0"
  },
  "havana": {
    "alt": "A red and white car passes the arcades of Old Havana.",
    "author": "gildemax",
    "coordinates": "23.1136° N, 82.3666° W",
    "file": "Street_3_La_Habana_Vieja.JPG",
    "focus": 50,
    "license": "by-sa/4.0"
  },
  "hudson": {
    "alt": "Parked cars line the colorful storefronts of Warren Street in Hudson.",
    "author": "English Wikipedia user Daniel Case",
    "coordinates": "42.2529° N, 73.7910° W",
    "file": "Warren_Street_west_view%2C_Hudson%2C_NY.jpg",
    "focus": 86,
    "license": "by-sa/3.0"
  },
  "kandy": {
    "alt": "Cars cross an intersection below the balconies of a white corner building in Kandy.",
    "author": "Charith Gunarathna",
    "coordinates": "7.2906° N, 80.6337° E",
    "file": "Kandy_Sri_Lanka_%2825818382171%29.jpg",
    "focus": 50,
    "license": "by/2.0"
  },
  "malabar": {
    "alt": "A wooden hull rises above the ground between the palms of Kozhikode.",
    "author": "(WT-en) Rahulclt",
    "coordinates": "11.2588° N, 75.7804° E",
    "file": "Uru.jpg",
    "focus": 54,
    "license": "PD"
  },
  "manali": {
    "alt": "Clouds hang over the Beas River and the mountains near Manali.",
    "author": "Simrank0599",
    "coordinates": "32.2396° N, 77.1887° E",
    "file": "Beas_river_at_Manali.jpg",
    "focus": 70,
    "license": "by-sa/4.0"
  },
  "marrakesh": {
    "alt": "Steam rises from the stalls in Jemaa el-Fnaa at night.",
    "author": "JatRam",
    "coordinates": "31.6295° N, 7.9811° W",
    "file": "Jmaalfnaa.jpg",
    "focus": 50,
    "license": "by/3.0"
  },
  "medina": {
    "alt": "Visitors cross the open square beneath the rocky slopes of Mount Uhud in Medina.",
    "author": "Bintladen",
    "coordinates": "24.5247° N, 39.5692° E",
    "file": "Jabal-e-Uhud.jpg",
    "focus": 84,
    "license": "by-sa/4.0"
  },
  "meishan": {
    "alt": "Bronze incense burners stand before the tiled roof of Bao’en Temple in Meishan.",
    "author": "Nekitarc",
    "coordinates": "30.0422° N, 103.8318° E",
    "file": "%E7%9C%89%E5%B1%B1%E6%8A%A5%E6%81%A9%E5%AF%BA%E7%85%A7%E7%89%87.JPG",
    "focus": 53,
    "license": "by-sa/4.0"
  },
  "monaco": {
    "alt": "Guards in white uniforms march across the palace square in Monaco.",
    "author": "Nikolai Karaneschev",
    "coordinates": "43.7384° N, 7.4246° E",
    "file": "%D0%9C%D0%9E%D0%9D%D0%90%D0%9A%D0%9E_-_panoramio_%284%29.jpg",
    "focus": 73,
    "license": "by/3.0"
  },
  "riyadh": {
    "alt": "Warm shop lights line the covered passage of the incense souk in Riyadh.",
    "author": "Francisco Anzola",
    "coordinates": "24.7136° N, 46.6753° E",
    "file": "Incense_souk_in_downtown_Riyadh_%2812754047044%29.jpg",
    "focus": 60,
    "license": "by/2.0"
  },
  "saana": {
    "alt": "Hanging lamps illuminate a market stall in the old city of Sana’a.",
    "author": "Rod Waddington",
    "coordinates": "15.3694° N, 44.1910° E",
    "file": "Market_Stall%2C_Sanaa_%2810035122126%29.jpg",
    "focus": 53,
    "license": "by-sa/2.0"
  },
  "samarkand": {
    "alt": "Visitors walk between the blue tiled façades of Shah-i-Zinda in Samarkand.",
    "author": "Petar Milošević",
    "coordinates": "39.6542° N, 66.9597° E",
    "file": "Shohi-Zinda_majmuasi_%28Shah-i-Zinda%2C_%D0%A8%D0%B0%D1%85%D0%B8-%D0%97%D0%B8%D0%BD%D0%B4%D0%B0%29.jpg",
    "focus": 95,
    "license": "by-sa/4.0"
  },
  "serengeti": {
    "alt": "Elephants cross dry grass in front of low hills in Serengeti National Park.",
    "author": "Mario Falcetti",
    "coordinates": "2.3333° S, 34.8333° E",
    "file": "Tanzania-_Serengeti_National_Park-_elefante.jpg",
    "focus": 77,
    "license": "by/4.0"
  },
  "sicily": {
    "alt": "Snow covers Mount Etna above the rooftops of Catania.",
    "author": "BenAveling",
    "coordinates": "37.5994° N, 14.0154° E",
    "file": "Mt_Etna_and_Catania1.jpg",
    "focus": 50,
    "license": "by-sa/4.0"
  },
  "siwa": {
    "alt": "A lamp lights a palm-lined road beside two dovecotes in Siwa Oasis.",
    "author": "Mohammed Moussa",
    "coordinates": "29.2032° N, 25.5195° E",
    "file": "Siwa_oasis_-_Egypt.jpg",
    "focus": 50,
    "license": "by-sa/3.0"
  },
  "tangiers": {
    "alt": "People gather beside an arched gateway in Tangier at dusk.",
    "author": "Dennis Sylvester Hurd",
    "coordinates": "35.7595° N, 5.8340° W",
    "file": "Evening_in_Tangier_%2855308776215%29.jpg",
    "focus": 65,
    "license": "by/4.0"
  },
  "tarifa": {
    "alt": "Evening light falls across the rocks and sand of Los Lances beach in Tarifa.",
    "author": "Andrew Nash",
    "coordinates": "36.0143° N, 5.6044° W",
    "file": "Tarifa_Playa_de_Los_Lances_-_05_%2810479559976%29.jpg",
    "focus": 55,
    "license": "by-sa/2.0"
  },
  "tigris": {
    "alt": "A bridge crosses the Tigris in the haze of central Baghdad.",
    "author": "Zzztriple2000",
    "coordinates": "33.3152° N, 44.3661° E",
    "file": "Haifa_street%2C_as_seen_from_the_medical_city_hospital_across_the_tigres.jpg",
    "focus": 63,
    "license": "PD"
  },
  "tobago": {
    "alt": "A fisher leans over the side of a white boat in the waters off Tobago.",
    "author": "Kalamazadkhan",
    "coordinates": "11.1889° N, 60.6317° W",
    "file": "Artisanal_Fishing_-_Tobago%2C_West_Indies.jpg",
    "focus": 50,
    "license": "by-sa/4.0"
  }
};

export function destinationPhoto(slug: string, coordinates?: string) {
  const photo = destinationPhotos[slug];
  // Keep the map if a catalog record is moved or reused for another place.
  return coordinates && photo?.coordinates === coordinates ? photo : null;
}
