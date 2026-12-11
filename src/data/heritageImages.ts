export interface HeritageImageRecord {
  id: string;
  monumentNameEn: string;
  monumentNameKn: string;
  localImagePath: string;
  remoteImageUrl: string;
  sourceName: string;
  sourcePageUrl: string;
  photographer: string;
  license: string;
  imageDescription: string;
  mimeType: string;
  width: number;
  height: number;
  objectPosition: 'center' | 'top' | 'bottom';
  verified: boolean;
}

export const HERITAGE_IMAGES: Record<string, HeritageImageRecord> = {
  hampi: {
    id: 'hampi',
    monumentNameEn: 'Hampi & Vittala Complex',
    monumentNameKn: 'ಹಂಪಿ ಮತ್ತು ವಿಠ್ಠಲ ದೇವಾಲಯ ಸಂಕೀರ್ಣ',
    localImagePath: '/assets/heritage/hampi.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Stone_Chariot_Vittala_Temple.jpg/1280px-Stone_Chariot_Vittala_Temple.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Stone_Chariot_Vittala_Temple.jpg',
    photographer: 'Suraj S Rao',
    license: 'CC BY-SA 4.0',
    imageDescription: 'Stone Chariot and Vittala Temple courtyard at Hampi, Karnataka (ASI Monument).',
    mimeType: 'image/jpeg',
    width: 6000,
    height: 4000,
    objectPosition: 'center',
    verified: true,
  },
  halebidu: {
    id: 'halebidu',
    monumentNameEn: 'Halebidu Hoysaleswara Temple',
    monumentNameKn: 'ಹಳೇಬೀಡು ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ',
    localImagePath: '/assets/heritage/halebidu.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Hoysaleswara_Temple_at_Halebidu.jpg/1280px-Hoysaleswara_Temple_at_Halebidu.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Hoysaleswara_Temple_at_Halebidu.jpg',
    photographer: 'Rohit Sharma',
    license: 'CC BY-SA 4.0',
    imageDescription:
      'Exterior architecture and intricate soapstone carvings of the 12th-century Hoysaleswara Temple at Halebidu.',
    mimeType: 'image/jpeg',
    width: 5680,
    height: 3195,
    objectPosition: 'center',
    verified: true,
  },
  belur: {
    id: 'belur',
    monumentNameEn: 'Belur Chennakeshava Temple',
    monumentNameKn: 'ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ',
    localImagePath: '/assets/heritage/belur.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Belur%2C_Chennakeshava_Temple_%289882102615%29.jpg/1280px-Belur%2C_Chennakeshava_Temple_%289882102615%29.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Belur,_Chennakeshava_Temple_(9882102615).jpg',
    photographer: 'Arian Zwegers',
    license: 'CC BY 2.0',
    imageDescription: 'Stellate exterior and sculptural walls of Chennakeshava Temple at Belur, Hassan District.',
    mimeType: 'image/jpeg',
    width: 5184,
    height: 3456,
    objectPosition: 'center',
    verified: true,
  },
  badami: {
    id: 'badami',
    monumentNameEn: 'Badami Cave Temples',
    monumentNameKn: 'ಬಾದಾಮಿ ಗುಹಾ ದೇವಾಲಯಗಳು',
    localImagePath: '/assets/heritage/badami.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg/1280px-6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg',
    photographer: 'Ms Sarah Welch',
    license: 'CC BY-SA 4.0',
    imageDescription: '6th-7th century rock-cut red sandstone Badami cave temples overlooking Agastya Lake.',
    mimeType: 'image/jpeg',
    width: 4032,
    height: 3024,
    objectPosition: 'center',
    verified: true,
  },
  pattadakal: {
    id: 'pattadakal',
    monumentNameEn: 'Pattadakal UNESCO Temple Complex',
    monumentNameKn: 'ಪಟ್ಟದಕಲ್ಲು ಯುನೆಸ್ಕೋ ದೇವಾಲಯ ಸಂಕೀರ್ಣ',
    localImagePath: '/assets/heritage/pattadakal.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Virupaksha_Temple-Pattadakal-Karnataka-01.jpg/1280px-Virupaksha_Temple-Pattadakal-Karnataka-01.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Virupaksha_Temple-Pattadakal-Karnataka-01.jpg',
    photographer: 'Sachin Ravikumar',
    license: 'CC BY-SA 4.0',
    imageDescription: 'Virupaksha Temple at the Pattadakal UNESCO World Heritage complex, Bagalkot District.',
    mimeType: 'image/jpeg',
    width: 4032,
    height: 3024,
    objectPosition: 'center',
    verified: true,
  },
  talagunda: {
    id: 'talagunda',
    monumentNameEn: 'Talagunda Pranaveshwara & Royal Pillar',
    monumentNameKn: 'ತಾಳಗುಂದ ಪ್ರಣವೇಶ್ವರ ಮತ್ತು ಕದಂಬ ಸ್ತಂಭ ಶಾಸನ',
    localImagePath: '/assets/heritage/talagunda.jpg',
    remoteImageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/73/Praneshwara_Temple_Talagunda.JPG',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Praneshwara_Temple_Talagunda.JPG',
    photographer: 'Amarrg',
    license: 'CC BY-SA 4.0',
    imageDescription: 'Ancient Pranaveshwara Temple and inscribed stone stele at Talagunda, Shivamogga District.',
    mimeType: 'image/jpeg',
    width: 1037,
    height: 778,
    objectPosition: 'center',
    verified: true,
  },
  'mysore-palace': {
    id: 'mysore-palace',
    monumentNameEn: 'Mysore Royal Palace (Amba Vilas)',
    monumentNameKn: 'ಮೈಸೂರು ಅರಮನೆ (ಅಂಬಾ ವಿಲಾಸ)',
    localImagePath: '/assets/heritage/mysore.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Mysore_Palace_%28Amba_Vilas_Palace%29_in_the_city_of_Mysore%2C_Karnataka_-_20180128_182316.jpg/1280px-Mysore_Palace_%28Amba_Vilas_Palace%29_in_the_city_of_Mysore%2C_Karnataka_-_20180128_182316.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl:
      'https://commons.wikimedia.org/wiki/File:Mysore_Palace_(Amba_Vilas_Palace)_in_the_city_of_Mysore,_Karnataka_-_20180128_182316.jpg',
    photographer: 'Tulsi Bhagat',
    license: 'CC BY-SA 4.0',
    imageDescription: 'Exterior facade of Amba Vilas Palace (Mysore Royal Palace) in Mysuru, Karnataka.',
    mimeType: 'image/jpeg',
    width: 4128,
    height: 3096,
    objectPosition: 'center',
    verified: true,
  },
  shravanabelagola: {
    id: 'shravanabelagola',
    monumentNameEn: 'Shravanabelagola Monolithic Colossus',
    monumentNameKn: 'ಶ್ರವಣಬೆಳಗೊಳ ಗೊಮ್ಮಟೇಶ್ವರ ಬಾಹುಬಲಿ',
    localImagePath: '/assets/heritage/shravanabelagola.jpg',
    remoteImageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Shravanabelagola_-_Gommateshwara_Statue_1.jpg/1280px-Shravanabelagola_-_Gommateshwara_Statue_1.jpg',
    sourceName: 'Wikimedia Commons',
    sourcePageUrl: 'https://commons.wikimedia.org/wiki/File:Shravanabelagola_-_Gommateshwara_Statue_1.jpg',
    photographer: 'Venkygrams',
    license: 'CC BY-SA 4.0',
    imageDescription: 'Monolithic granite statue of Gommateshwara Bahubali atop Vindhyagiri hill, Shravanabelagola.',
    mimeType: 'image/jpeg',
    width: 4608,
    height: 3456,
    objectPosition: 'top',
    verified: true,
  },
};

export function getHeritageImageById(id: string): HeritageImageRecord | undefined {
  return HERITAGE_IMAGES[id];
}
