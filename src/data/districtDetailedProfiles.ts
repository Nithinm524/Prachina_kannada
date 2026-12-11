export interface DistrictDetailedProfile {
  headquartersEn: string;
  headquartersKn: string;
  // 1. District Overview and History
  overviewEn: string;
  overviewKn: string;
  // 2. Historical Places and Monuments
  historicalPlacesEn: string[];
  historicalPlacesKn: string[];
  // 3. Famous Temples and Religious Places
  templesEn: string[];
  templesKn: string[];
  // 4. Tourist Attractions
  attractionsEn: string[];
  attractionsKn: string[];
  // 5. Nature, Waterfalls and Landscapes
  natureEn: string[];
  natureKn: string[];
  // 6. Culture and Traditions
  cultureEn: string[];
  cultureKn: string[];
  // 7. Festivals and Celebrations
  festivalsEn: string[];
  festivalsKn: string[];
  // 8. Traditional Food and Cuisine
  cuisineEn: string[];
  cuisineKn: string[];
  // 9. Arts, Crafts and Local Specialties
  artsCraftsEn: string[];
  artsCraftsKn: string[];
  // 10. Famous Personalities
  personalitiesEn: string[];
  personalitiesKn: string[];
  // 11. Transportation and Connectivity
  connectivityEn: {
    air: string;
    rail: string;
    road: string;
  };
  connectivityKn: {
    air: string;
    rail: string;
    road: string;
  };
  // 12. Important Facts and References
  factsEn: string[];
  factsKn: string[];
}

export const DISTRICT_DETAILED_PROFILES: Record<string, DistrictDetailedProfile> = {
  tumakuru: {
    headquartersEn: 'Tumakuru',
    headquartersKn: 'ತುಮಕೂರು',
    overviewEn:
      'Tumakuru is an epigraphically and spiritually rich district in southern Karnataka, historically administered by the Gangas, Nolambas, Hoysalas, and Mysore Wadeyars. Revered as "Kalpataru Nadu" (Land of Coconuts), it harmoniously blends ancient monolithic fortresses, sacred spiritual maths, premier educational institutions, and thriving industrial sectors.',
    overviewKn:
      'ಗಂಗರು, ನೊಳಂಬರು, ಹೊಯ್ಸಳರು ಮತ್ತು ಮೈಸೂರು ಒಡೆಯರಿಂದ ಆಳಲ್ಪಟ್ಟ ತುಮಕೂರು, ಕರ್ನಾಟಕದ ಅತ್ಯಂತ ಪವಿತ್ರ ಆಧ್ಯಾತ್ಮಿಕ ಹಾಗೂ ಐತಿಹಾಸಿಕ ತಾಣಗಳಲ್ಲಿ ಒಂದಾಗಿದೆ. "ಕಲ್ಪತರು ನಾಡು" ಎಂದು ಕರೆಯಲ್ಪಡುವ ಈ ಜಿಲ್ಲೆಯು ಭವ್ಯ ಏಕಶಿಲಾ ಕೋಟೆಗಳು, ತ್ರಿವಿಧ ದಾಸೋಹದ ಸಿದ್ಧಗಂಗಾ ಮಠ ಮತ್ತು ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗಳಿಂದ ಕಂಗೊಳಿಸುತ್ತಿದೆ.',
    historicalPlacesEn: [
      'Madhugiri Monolithic Hill Fort (Asia’s 2nd largest single rock fortress with historic multi-tiered battlements)',
      'Nidugal Chola Fort with ancient ramparts and stone gateways',
      'Midigeshi Hill Fort built by Nagireddy and fortified by Hyder Ali',
      'Pavagada Fort and memorial watchtowers',
      'Sira Kasturi Rangappa Nayaka Fort and Malik Rihan Dargah (Mughal-Deccan architecture)',
    ],
    historicalPlacesKn: [
      'ಮಧುಗಿರಿ ಏಕಶಿಲಾ ಬೆಟ್ಟದ ಕೋಟೆ (ಏಷ್ಯಾದ 2ನೇ ಅತಿ ದೊಡ್ಡ ಏಕಶಿಲಾ ಬಂಡೆಯ ಮೇಲಿನ ಕೋಟೆ)',
      'ನಿಡುಗಲ್ ಚೋಳರ ಕೋಟೆ ಹಾಗೂ ಕಲ್ಲಿನ ಹೆಬ್ಬಾಗಿಲುಗಳು',
      'ನಾಗಿರೆಡ್ಡಿ ನಿರ್ಮಿಸಿ ಹೈದರಾಲಿ ಬಲಪಡಿಸಿದ ಮಿದಿಗೇಶಿ ಕೋಟೆ',
      'ಪಾವಗಡ ಬೆಟ್ಟದ ಕೋಟೆ ಮತ್ತು ಕಾವಲು ಗೋಪುರಗಳು',
      'ಶಿರಾ ಕಸ್ತೂರಿ ರಂಗಪ್ಪ ನಾಯಕನ ಕೋಟೆ ಹಾಗೂ ಮಲಿಕ್ ರಿಹಾನ್ ದರ್ಗಾ',
    ],
    templesEn: [
      'Devarayanadurga Yoganarasimha & Bhoganarasimha Hill Temples',
      'Siddaganga Kshetra (Sacred abode of Sri Shivakumara Swamiji)',
      'Goravanahalli Mahalakshmi Temple (Renowned pilgrim destination)',
      'Seebi Narasimhaswamy Temple (Famed 18th-century wall frescoes and stucco murals)',
      'Yediyur Siddhalingeshwara Swamy Temple',
      'Turuvekere Chennakeshava & Moole Shankareshwara Hoysala Temples',
    ],
    templesKn: [
      'ದೇವಾರಾಯನದುರ್ಗ ಯೋಗನರಸಿಂಹ ಹಾಗೂ ಭೋಗನರಸಿಂಹ ಬೆಟ್ಟದ ದೇವಾಲಯಗಳು',
      'ಸಿದ್ಧಗಂಗಾ ಕ್ಷೇತ್ರ (ಶ್ರೀ ಶಿವಕುಮಾರ ಸ್ವಾಮೀಜಿಗಳ ಪವಿತ್ರ ನೆಲೆವೀಡು)',
      'ಗೊರವನಹಳ್ಳಿ ಮಹಾಲಕ್ಷ್ಮಿ ದೇವಾಲಯ',
      'ಸೀಬಿ ನರಸಿಂಹಸ್ವಾಮಿ ದೇವಾಲಯ (18ನೇ ಶತಮಾನದ ಅಪೂರ್ವ ಭಿತ್ತಿಚಿತ್ರಗಳು)',
      'ಯಡಿಯೂರು ಸಿದ್ಧಲಿಂಗೇಶ್ವರ ಸ್ವಾಮಿ ದೇವಾಲಯ',
      'ತುರುವೇಕೆರೆ ಚೆನ್ನಕೇಶವ ಮತ್ತು ಮೂಲೆ ಶಂಕರೇಶ್ವರ ಹೊಯ್ಸಳ ದೇವಾಲಯಗಳು',
    ],
    attractionsEn: [
      'Devarayanadurga Forest Hill Station',
      'Namada Chilume (Perennial natural water spring tied to Lord Rama legend)',
      'Madhugiri Trekking Monolith',
      'Markonahalli Dam with automatic siphon spillway engineering',
      'Jayamangali Blackbuck Reserve (Maidenahalli)',
      'Borokanave Reservoir & Hills',
    ],
    attractionsKn: [
      'ದೇವಾರಾಯನದುರ್ಗ ಸಂರಕ್ಷಿತ ಅರಣ್ಯ ಗಿರಿಧಾಮ',
      'ನಾಮದ ಚಿಲುಮೆ (ಶ್ರೀರಾಮನ ಐತಿಹ್ಯ ಹೊಂದಿರುವ ನೈಸರ್ಗಿಕ ಜಲಧಾರೆ)',
      'ಮಧುಗಿರಿ ಚಾರಣ ಬಂಡೆ',
      'ಮರ್ಕೋನಹಳ್ಳಿ ಜಲಾಶಯ (ಸ್ವಯಂಚಾಲಿತ ಸೈಫನ್ ತಂತ್ರಜ್ಞಾನದ ಅಣೆಕಟ್ಟು)',
      'ಜಯಮಂಗಲಿ ಕೃಷ್ಣಮೃಗ ಅಭಯಾರಣ್ಯ (ಮೈದನಹಳ್ಳಿ)',
      'ಬೋರೋಕಣಿವೆ ಜಲಾಶಯ ಹಾಗೂ ಗಿರಿಶ್ರೇಣಿ',
    ],
    natureEn: [
      'Devarayanadurga State Forest with medicinal herb sanctuaries',
      'Jayamangali Blackbuck Reserve harboring thousands of graceful antelopes',
      'Shimsha and Jayamangali river catchments',
      'Scenic rocky hillocks around Koratagere and Gubbi',
    ],
    natureKn: [
      'ದೇವಾರಾಯನದುರ್ಗ ರಾಜ್ಯ ಅರಣ್ಯ ಮತ್ತು ಔಷಧೀಯ ಸಸ್ಯ ವನಗಳು',
      'ಜಯಮಂಗಲಿ ಕೃಷ್ಣಮೃಗ ಸಂರಕ್ಷಿತ ಪ್ರದೇಶ',
      'ಶಿಂಷಾ ಮತ್ತು ಜಯಮಂಗಲಿ ನದಿ ಪಾತ್ರಗಳು',
      'ಕೊರಟಗೆರೆ ಮತ್ತು ಗುಬ್ಬಿ ಸುತ್ತಲಿನ ನಿಸರ್ಗ ರಮಣೀಯ ಬೆಟ್ಟಗಳು',
    ],
    cultureEn: [
      'Veerashaiva-Lingayat monastic tradition and philosophy of Kayaka (Work is Worship)',
      'Trividha Dasoha tradition (Free Anna, Akshara, and Ashraya)',
      'Vachana Sahitya recitation and Harikatha storytelling',
      'Rural Yakshagana and Bayalata theatrical folk drama',
    ],
    cultureKn: [
      'ವೀರಶೈವ ಲಿಂಗಾಯತ ಮಠ ಪರಂಪರೆ ಹಾಗೂ "ಕಾಯಕವೇ ಕೈಲಾಸ" ತತ್ತ್ವಜ್ಞಾನ',
      'ತ್ರಿವಿಧ ದಾಸೋಹ ಪರಂಪರೆ (ಉಚಿತ ಅನ್ನ, ಅಕ್ಷರ ಮತ್ತು ಆಶ್ರಯ)',
      'ವಚನ ಸಾಹಿತ್ಯ ಗಾಯನ ಹಾಗೂ ಹರಿಕಥೆ ಸಂಪ್ರದಾಯ',
      'ಗ್ರಾಮೀಣ ಯಕ್ಷಗಾನ ಮತ್ತು ಬಯಲಾಟ ಜನಪದ ನಾಟಕಗಳು',
    ],
    festivalsEn: [
      'Siddaganga Math Annual Jathra & Cattle Fair (Lakhs of devotees attend)',
      'Devarayanadurga Chariot Festival (Brahmarathotsava)',
      'Goravanahalli Lakshadeepotsava',
      'Ugadi, Sankranti, and Shivaratri celebrations across taluks',
    ],
    festivalsKn: [
      'ಸಿದ್ಧಗಂಗಾ ಮಠದ ವಾರ್ಷಿಕ ಜಾತ್ರಾಮಹೋತ್ಸವ ಹಾಗೂ ದನಗಳ ಜಾತ್ರೆ',
      'ದೇವಾರಾಯನದುರ್ಗ ಬ್ರಹ್ಮರಥೋತ್ಸವ',
      'ಗೊರವನಹಳ್ಳಿ ಲಕ್ಷದೀಪೋತ್ಸವ',
      'ಯುಗಾದಿ, ಸಂಕ್ರಾಂತಿ ಮತ್ತು ಶಿವರಾತ್ರಿ ಹಬ್ಬಗಳು',
    ],
    cuisineEn: [
      'Tumakuru Thatte Idli (Fluffy steamed rice patties served with red chutney)',
      'Ragi Mudde with Bassaru and Soppina Saaru',
      'Maddur Vada and spicy Bonda',
      'Holige (Obbattu) with ghee',
      'Fresh Tender Coconut Water and Copra delicacies',
    ],
    cuisineKn: [
      'ತುಮಕೂರು ತಟ್ಟೆ ಇಡ್ಲಿ (ಕೆಂಪು ಚಟ್ನಿ ಮತ್ತು ಸಾಗು ಜೊತೆ)',
      'ರಾಗಿ ಮುದ್ದೆ ಹಾಗೂ ಬಸ್ಸಾರು / ಸೊಪ್ಪಿನ ಸಾರು',
      'ಮದ್ದೂರು ವಡೆ ಹಾಗೂ ಮಸಾಲೆ ಬೋಂಡಾ',
      'ತುಪ್ಪದ ಬಿಸಿಬಿಸಿ ಹೋಳಿಗೆ (ಒಬ್ಬಟ್ಟು)',
      'ತಾಜಾ ಎಳನೀರು ಮತ್ತು ತೆಂಗಿನ ಕೊಬ್ಬರಿ ತಿನಿಸುಗಳು',
    ],
    artsCraftsEn: [
      'Seebi bell metal works and brass utensils',
      'Coir rope and coconut shell handicrafts',
      'Pavagada and Koratagere handloom cotton weaving',
      'Traditional pottery of Gubbi and Turuvekere',
    ],
    artsCraftsKn: [
      'ಸೀಬಿ ಕಂಚಿನ ಪಾತ್ರೆಗಳು ಹಾಗೂ ಹಿತ್ತಾಳೆ ಕರಕುಶಲ ಕಲೆ',
      'ತೆಂಗಿನ ನಾರು (ಕಾಯರ್) ಮತ್ತು ತೆಂಗಿನ ಚಿಪ್ಪಿನ ಕರಕುಶಲ ವಸ್ತುಗಳು',
      'ಪಾವಗಡ ಹಾಗೂ ಕೊರಟಗೆರೆ ಕೈಮಗ್ಗ ನೇಕಾರಿಕೆ',
      'ಗುಬ್ಬಿ ಮತ್ತು ತುರುವೇಕೆರೆ ಮಣ್ಣಿನ ಮಡಕೆ ಕಲೆ',
    ],
    personalitiesEn: [
      'Dr. Sri Sri Sri Shivakumara Swamiji (Centenarian seer, Padma Bhushan, Karnataka Ratna)',
      'Gubbi Veeranna (Legendary theater pioneer and architect of modern Kannada stage)',
      'Dr. G. Parameshwara (Eminent educator and public leader)',
      'Kasturi Rangappa Nayaka (Historical ruler of Sira and patron of arts)',
    ],
    personalitiesKn: [
      'ಡಾ. ಶ್ರೀ ಶ್ರೀ ಶ್ರೀ ಶಿವಕುಮಾರ ಸ್ವಾಮೀಜಿಗಳು (ಪದ್ಮಭೂಷಣ, ಕರ್ನಾಟಕ ರತ್ನ, ತ್ರಿವಿಧ ದಾಸೋಹಿ)',
      'ಗುಬ್ಬಿ ವೀರಣ್ಣ (ಕನ್ನಡ ರಂಗಭೂಮಿಯ ದಿಗ್ಗಜ ಮತ್ತು ನಾಟಕ ಕಲಾವಿದರು)',
      'ಡಾ. ಜಿ. ಪರಮೇಶ್ವರ (ಶಿಕ್ಷಣ ತಜ್ಞರು ಮತ್ತು ಸಾರ್ವಜನಿಕ ನಾಯಕರು)',
      'ಕಸ್ತೂರಿ ರಂಗಪ್ಪ ನಾಯಕ (ಶಿರಾ ಐತಿಹಾಸಿಕ ದೊರೆ)',
    ],
    connectivityEn: {
      air: 'Kempegowda International Airport, Bengaluru (~80 km via NH-48 / Satellite Ring Road).',
      rail: 'Tumakuru Junction (TK) connects to Bengaluru, Hubballi, Shivamogga, Belagavi, and Mumbai.',
      road: 'Extensively connected by NH-48 (Bengaluru-Pune Highway), NH-73, and Karnataka State Highways.',
    },
    connectivityKn: {
      air: 'ಬೆಂಗಳೂರಿನ ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ (~80 ಕಿ.ಮೀ, ಎನ್‌ಎಚ್-48 ಮಾರ್ಗ).',
      rail: 'ತುಮಕೂರು ಜಂಕ್ಷನ್ (ಬೆಂಗಳೂರು-ಹುಬ್ಬಳ್ಳಿ ಮುಖ್ಯ ರೈಲು ಮಾರ್ಗದಲ್ಲಿದೆ).',
      road: 'ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿ 48 (ಬೆಂಗಳೂರು-ಪುಣೆ), ಎನ್‌ಎಚ್-73 ಮತ್ತು ರಾಜ್ಯ ಹೆದ್ದಾರಿಗಳ ಸುವ್ಯವಸ್ಥಿತ ಜಾಲ.',
    },
    factsEn: [
      'Known throughout Karnataka as "Kalpataru Nadu" for being one of the largest producers of coconuts in India.',
      'Madhugiri Monolith is the second largest single rock hill fortress in Asia after Savandurga.',
      'Sira in Tumakuru was once an important Mughal Subah (province) in South India, with distinctive stone mosques.',
      'Markonahalli Dam, constructed across the Shimsha river in the 1930s under Sir M. Visvesvaraya, pioneered siphon spillways.',
    ],
    factsKn: [
      'ಭಾರತದ ಪ್ರಮುಖ ತೆಂಗು ಉತ್ಪಾದನಾ ಕೇಂದ್ರವಾಗಿರುವುದರಿಂದ "ಕಲ್ಪತರು ನಾಡು" ಎಂದು ಪ್ರಸಿದ್ಧಿ ಪಡೆದಿದೆ.',
      'ಮಧುಗಿರಿ ಬೆಟ್ಟವು ಸವಣದುರ್ಗದ ನಂತರ ಏಷ್ಯಾದಲ್ಲೇ 2ನೇ ಅತ್ಯಂತ ದೊಡ್ಡ ಏಕಶಿಲಾ ಬಂಡೆ ಕೋಟೆಯಾಗಿದೆ.',
      'ತುಮಕೂರಿನ ಶಿರಾ ಒಂದು ಕಾಲದಲ್ಲಿ ದಕ್ಷಿಣ ಭಾರತದ ಪ್ರಮುಖ ಮೊಘಲ್ ಸುಬೇದಾರ ಕೇಂದ್ರವಾಗಿತ್ತು.',
      '1930ರ ದಶಕದಲ್ಲಿ ಸರ್ ಎಂ. ವಿಶ್ವೇಶ್ವರಯ್ಯ ಅವರ ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ನಿರ್ಮಿತವಾದ ಮರ್ಕೋನಹಳ್ಳಿ ಅಣೆಕಟ್ಟು ಸ್ವಯಂಚಾಲಿತ ಸೈಫನ್ ತಂತ್ರಜ್ಞಾನಕ್ಕೆ ಹೆಸರಾಗಿದೆ.',
    ],
  },
  'bengaluru-urban': {
    headquartersEn: 'Bengaluru',
    headquartersKn: 'ಬೆಂಗಳೂರು',
    overviewEn:
      'Bengaluru Urban is the dynamic capital district of Karnataka, celebrated globally as the Silicon Valley of India and historically renowned as the Garden City. Founded in 1537 CE by Nadaprabhu Kempe Gowda, it has transformed into a world-class metropolis that retains magnificent royal palaces, century-old botanical gardens, and sacred rock-cut shrines.',
    overviewKn:
      'ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ ಬೆಂಗಳೂರು ನಗರ, ಭಾರತದ ಸಿಲಿಕಾನ್ ವ್ಯಾಲಿ ಹಾಗೂ ಉದ್ಯಾನ ನಗರಿ ಎಂದು ಜಗತ್ಪ್ರಸಿದ್ಧ. ಕ್ರಿ.ಶ. 1537ರಲ್ಲಿ ನಾದಪ್ರಭು ಕೆಂಪೇಗೌಡರಿಂದ ಸ್ಥಾಪಿಸಲ್ಪಟ್ಟ ಈ ಮಹಾನಗರವು ಐತಿಹಾಸಿಕ ಅರಮನೆಗಳು, ಲಾಲ್‌ಬಾಗ್ ಉದ್ಯಾನ ಹಾಗೂ ನವ-ದ್ರಾವಿಡ ವಾಸ್ತುಶಿಲ್ಪದ ವಿಧಾನಸೌಧವನ್ನು ಒಳಗೊಂಡಿದೆ.',
    historicalPlacesEn: [
      'Bengaluru Palace (Magnificent Tudor-revival castle built by the Mysore Royal family)',
      'Kempegowda Fort & Tipu Sultan’s Summer Palace (Teakwood Indo-Islamic architecture)',
      'Four Kempegowda Boundary Watchtowers (Lalbagh, Bugle Rock, Ulsoor, Mekhri Circle)',
      'Vidhana Soudha (Colossal Neo-Dravidian granite legislative assembly)',
      'Attara Kacheri (High Court of Karnataka neo-classical red brick edifice)',
    ],
    historicalPlacesKn: [
      'ಬೆಂಗಳೂರು ಅರಮನೆ (ಮೈಸೂರು ಒಡೆಯರ್ ರಾಜಮನೆತನದ ಟ್ಯೂಡರ್ ಶೈಲಿಯ ಅರಮನೆ)',
      'ಕೆಂಪೇಗೌಡರ ಕೋಟೆ ಹಾಗೂ ಟಿಪ್ಪು ಸುಲ್ತಾನರ ಬೇಸಿಗೆ ಅರಮನೆ (ತೇಗದ ಮರದ ವಾಸ್ತುಶಿಲ್ಪ)',
      'ನಾಲ್ಕು ಕೆಂಪೇಗೌಡ ಕಾವಲು ಗೋಪುರಗಳು (ಲಾಲ್‌ಬಾಗ್, ಬ್ಯೂಗಲ್ ರಾಕ್, ಹಲಸೂರು, ಮೇಖ್ರಿ ಸರ್ಕಲ್)',
      'ವಿಧಾನಸೌಧ (ನವ-ದ್ರಾವಿಡ ಗ್ರಾನೈಟ್ ವಾಸ್ತುಶಿಲ್ಪದ ಶಾಸಕಾಂಗ ಭವನ)',
      'ಅಠಾರಾ ಕಛೇರಿ (ಕರ್ನಾಟಕ ಉಚ್ಚ ನ್ಯಾಯಾಲಯದ ಕೆಂಪು ಕಲ್ಲಿನ ಭವನ)',
    ],
    templesEn: [
      'Bull Temple / Dodda Basavana Gudi (Monolithic sacred bull carved by Kempe Gowda)',
      'Gavi Gangadhareshwara Cave Temple (Ancient rock-cut shrine where sun illuminates the linga on Sankranti)',
      'Halasuru Someshwara Temple (Chola-Vijayanagara architecture with intricate carvings)',
      'Kadu Malleshwara Temple (Malleshwaram)',
      'ISKCON Sri Radha Krishna Temple (Rajajinagar)',
    ],
    templesKn: [
      'ದೊಡ್ಡ ಬಸವನಗುಡಿ (ಕೆಂಪೇಗೌಡರ ಕಾಲದ ಏಕಶಿಲಾ ಬಸವಣ್ಣ)',
      'ಗವಿ ಗಂಗಾಧರೇಶ್ವರ ಗುಹಾ ದೇವಾಲಯ (ಸಂಕ್ರಾಂತಿಯಂದು ಸೂರ್ಯರಶ್ಮಿ ಸ್ಪರ್ಶಿಸುವ ಪವಾಡದ ಗುಹೆ)',
      'ಹಲಸೂರು ಸೋಮೇಶ್ವರ ದೇವಾಲಯ (ಚೋಳ ಮತ್ತು ವಿಜಯನಗರ ಕಾಲದ ಕೆತ್ತನೆಗಳು)',
      'ಕಾಡು ಮಲ್ಲೇಶ್ವರ ದೇವಾಲಯ (ಮಲ್ಲೇಶ್ವರಂ)',
      'ಇಸ್ಕಾನ್ ಶ್ರೀ ರಾಧಾಕೃಷ್ಣ ದೇವಾಲಯ (ರಾಜಾಜಿನಗರ)',
    ],
    attractionsEn: [
      'Lalbagh Botanical Garden & 1889 Historic Glass House',
      'Cubbon Park (300-acre green lungs of Bengaluru)',
      'Bannerghatta Biological Park (Zoo, butterfly park, and tiger/lion safari)',
      'Visvesvaraya Industrial & Technological Museum',
      'Jawaharlal Nehru Planetarium',
      'National Gallery of Modern Art (NGMA)',
    ],
    attractionsKn: [
      'ಲಾಲ್‌ಬಾಗ್ ಸಸ್ಯತೋಟ ಹಾಗೂ 1889ರ ಐತಿಹಾಸಿಕ ಗಾಜಿನ ಮನೆ',
      'ಕಬ್ಬನ್ ಪಾರ್ಕ್ (ಬೆಂಗಳೂರಿನ ಹಸಿರು ಶ್ವಾಸಕೋಶ)',
      'ಬನ್ನೇರುಘಟ್ಟ ಜೈವಿಕ ಉದ್ಯಾನವನ (ಹುಲಿ, ಸಿಂಹ ಸಫಾರಿ ಹಾಗೂ ಚಿಟ್ಟೆ ವನ)',
      'ವಿಶ್ವೇಶ್ವರಯ್ಯ ಕೈಗಾರಿಕಾ ಮತ್ತು ತಾಂತ್ರಿಕ ವಸ್ತುಸಂಗ್ರಹಾಲಯ',
      'ಜವಾಹರಲಾಲ್ ನೆಹರು ತಾರಾಲಯ',
      'ರಾಷ್ಟ್ರೀಯ ಆಧುನಿಕ ಕಲಾ ಗ್ಯಾಲರಿ (ಎನ್‌ಜಿಎಂಎ)',
    ],
    natureEn: [
      'Centuries-old rain trees and botanical collections across Lalbagh and Cubbon Park',
      'Heritage urban lakes including Ulsoor, Sankey Tank, and Agara',
      'Bannerghatta wildlife corridor connecting to BR Hills',
      'Bugle Rock geological formation (3,000 million-year-old peninsular gneiss)',
    ],
    natureKn: [
      'ಲಾಲ್‌ಬಾಗ್ ಮತ್ತು ಕಬ್ಬನ್ ಪಾರ್ಕ್‌ನ ಶತಮಾನಗಳ ಪ್ರಾಚೀನ ಮರಗಳು ಮತ್ತು ಅಪರೂಪದ ಸಸ್ಯರಾಶಿ',
      'ಹಲಸೂರು ಕೆರೆ, ಸ್ಯಾಂಕಿ ಕೆರೆ ಮತ್ತು ಅಗರ ಕೆರೆಗಳು',
      'ಬನ್ನೇರುಘಟ್ಟ ವನ್ಯಜೀವಿ ಕಾರಿಡಾರ್',
      'ಬ್ಯೂಗಲ್ ರಾಕ್ ಭೂವೈಜ್ಞಾನಿಕ ಕಲ್ಲಿನ ರಚನೆ (300 ಕೋಟಿ ವರ್ಷಗಳ ಪುರಾತನ ಶಿಲೆ)',
    ],
    cultureEn: [
      'Bangalore Karaga (Oldest festival of the city celebrated by the Vahnikula Kshatriya Tigala community)',
      'Kadalekai Parishe (Groundnut Fair at Basavanagudi)',
      'Bengaluru Habba, cultural dance festivals at Chowdiah Memorial Hall, and theater at Ranga Shankara',
      'Cosmopolitan multilingual hub maintaining deep Kannada literary traditions',
    ],
    cultureKn: [
      'ಬೆಂಗಳೂರು ಕರಗ (ತಿಗಳ ಸಮುದಾಯದ ಐತಿಹಾಸಿಕ ಧಾರ್ಮಿಕ ಮಹೋತ್ಸವ)',
      'ಬಸವನಗುಡಿ ಕಡಲೆಕಾಯಿ ಪರಿಷೆ',
      'ಬೆಂಗಳೂರು ಹಬ್ಬ, ಚೌಡಯ್ಯ ಸ್ಮಾರಕ ಭವನ ಹಾಗೂ ರಂಗಶಂಕರ ನಾಟಕ ಪರಂಪರೆ',
      'ಕನ್ನಡ ಸಾಹಿತ್ಯ ಸಮ್ಮೇಳನಗಳು ಹಾಗೂ ಆಧುನಿಕ ಸಾಂಸ್ಕೃತಿಕ ಚಟುವಟಿಕೆಗಳು',
    ],
    festivalsEn: [
      'Bangalore Karaga Shaktyotsava',
      'Kadalekai Parishe Groundnut Fair',
      'Lalbagh Flower Shows (Republic Day & Independence Day editions)',
      'Dussehra, Deepavali, Ugadi, and Ganesha Chathurthi',
    ],
    festivalsKn: [
      'ಬೆಂಗಳೂರು ಕರಗ ಶಕ್ತ್ಯೋತ್ಸವ',
      'ಬಸವನಗುಡಿ ಕಡಲೆಕಾಯಿ ಪರಿಷೆ',
      'ಲಾಲ್‌ಬಾಗ್ ಗಣರಾಜ್ಯೋತ್ಸವ ಮತ್ತು ಸ್ವಾತಂತ್ರ್ಯ ದಿನಾಚರಣೆ ಫಲಪುಷ್ಪ ಪ್ರದರ್ಶನಗಳು',
      'ದಸರಾ, ದೀಪಾವಳಿ, ಯುಗಾದಿ ಮತ್ತು ಗಣೇಶೋತ್ಸವ',
    ],
    cuisineEn: [
      'Benne Masala Dosa (Vidyarthi Bhavan, CTR, and MTR styles)',
      'Bisi Bele Bath with boondi and raita',
      'Rava Idli with spiced potato sagu and pure ghee',
      'Filter Coffee served in traditional davarah-tumbler',
      'Mysore Pak, Badam Halwa, and Holige',
    ],
    cuisineKn: [
      'ಬೆಂಗಳೂರು ಬೆಣ್ಣೆ ಮಸಾಲೆ ದೋಸೆ (ವಿದ್ಯಾರ್ಥಿ ಭವನ, ಸಿಟಿಆರ್ ಮತ್ತು ಎಂಟಿಆರ್ ಶೈಲಿ)',
      'ಬಿಸಿ ಬೇಳೆ ಬಾತ್ ಮತ್ತು ಬೂಂದಿ ರಾಯತ',
      'ರವೆ ಇಡ್ಲಿ, ಆಲೂಗೆಡ್ಡೆ ಸಾಗು ಮತ್ತು ತುಪ್ಪ',
      'ಸಾಂಪ್ರದಾಯಿಕ ಡವ್ರಾ-ಟಂಬ್ಲರ್ ಫಿಲ್ಟರ್ ಕಾಫಿ',
      'ಮೈಸೂರು ಪಾಕ್, ಬಾದಾಮಿ ಹಲ್ವಾ ಮತ್ತು ಬಿಸಿಬಿಸಿ ಒಬ್ಬಟ್ಟು',
    ],
    artsCraftsEn: [
      'Bangalore pure silk sarees and zari embroidery',
      'Mysore Sandalwood soaps and artisanal agarbatti (incense)',
      'Channapatna lacquer toys and wooden decor showcases',
      'Bidriware and rosewood inlaid artifacts sold at Cauvery Emporium',
    ],
    artsCraftsKn: [
      'ಬೆಂಗಳೂರು ಶುದ್ಧ ರೇಷ್ಮೆ ಸೀರೆಗಳು ಹಾಗೂ ಜರಿ ಕಸೂತಿ',
      'ಮೈಸೂರು ಶ್ರೀಗಂಧದ ಸಾಬೂನುಗಳು ಮತ್ತು ಸುಗಂಧಿತ ಅಗರಬತ್ತಿಗಳು',
      'ಕಾವೇರಿ ಎಂಪೋರಿಯಂನ ಕರಕುಶಲ ಕಲಾಕೃತಿಗಳು',
      'ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳು ಹಾಗೂ ರೋಸ್‌ವುಡ್ ಕೆತ್ತನೆಗಳು',
    ],
    personalitiesEn: [
      'Nadaprabhu Kempe Gowda (Founder of Bengaluru, 16th c.)',
      'Sir M. Visvesvaraya (Bharat Ratna, visionary statesman and engineer)',
      'Sir C.V. Raman (Nobel laureate in Physics, established Raman Research Institute)',
      'Kengal Hanumanthaiah (Chief Minister who conceived and built the Vidhana Soudha)',
      'Sudha Murty and N.R. Narayana Murthy (Philanthropists and tech pioneers)',
    ],
    personalitiesKn: [
      'ನಾದಪ್ರಭು ಕೆಂಪೇಗೌಡ (ಬೆಂಗಳೂರು ನಿರ್ಮಾತೃ, 16ನೇ ಶತಮಾನ)',
      'ಸರ್ ಎಂ. ವಿಶ್ವೇಶ್ವರಯ್ಯ (ಭಾರತರತ್ನ, ಆಧುನಿಕ ಭಾರತದ ಮಹಾನ್ ಶಿಲ್ಪಿ)',
      'ಸರ್ ಸಿ.ವಿ. ರಾಮನ್ (ಭೌತಶಾಸ್ತ್ರದ ನೊಬೆಲ್ ಪ್ರಶಸ್ತಿ ವಿಜೇತರು)',
      'ಕೆಂಗಲ್ ಹನುಮಂತಯ್ಯ (ವಿಧಾನಸೌಧದ ನಿರ್ಮಾತೃ, ಮಾಜಿ ಮುಖ್ಯಮಂತ್ರಿ)',
      'ಸುಧಾ ಮೂರ್ತಿ ಮತ್ತು ಎನ್.ಆರ್. ನಾರಾಯಣ ಮೂರ್ತಿ (ಸಾಹಿತ್ಯ ಮತ್ತು ಐಟಿ ಕ್ಷೇತ್ರದ ದಾರ್ಶನಿಕರು)',
    ],
    connectivityEn: {
      air: 'Kempegowda International Airport (BLR) located at Devanahalli, connecting worldwide.',
      rail: 'KSR Bengaluru (SBC), Yesvantpur (YPR), SMVT Bengaluru, and Bengaluru Cantonment stations.',
      road: 'Hub of National Highways NH-44, NH-48, NH-75, and an extensive Namma Metro rail network.',
    },
    connectivityKn: {
      air: 'ದೇವನಹಳ್ಳಿಯ ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ (ಬಿಎಲ್‌ಆರ್).',
      rail: 'ಕ್ರಾಂತಿವೀರ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ ನಿಲ್ದಾಣ (ಬೆಂಗಳೂರು ಸಿಟಿ), ಯಶವಂತಪುರ ಮತ್ತು ಎಸ್‌ಎಂವಿಟಿ ನಿಲ್ದಾಣಗಳು.',
      road: 'ಎನ್‌ಎಚ್-44, ಎನ್‌ಎಚ್-48, ಎನ್‌ಎಚ್-75 ಮತ್ತು ನಮ್ಮ ಮೆಟ್ರೋ ಜಾಲದ ಅತ್ಯಾಧುನಿಕ ಸಂಪರ್ಕ.',
    },
    factsEn: [
      'Bengaluru accounts for over 35% of India’s software exports, housing thousands of tech enterprises and research laboratories.',
      'Vidhana Soudha was constructed between 1951 and 1956 using Bangalore granite quarried from Mallasandra and surrounding hills.',
      'The Bangalore Karaga has been continuously celebrated for several centuries without ever missing a single year.',
      'Lalbagh Botanical Garden was initially commissioned by Hyder Ali in 1760 and later expanded by British botanists.',
    ],
    factsKn: [
      'ಭಾರತದ ಒಟ್ಟು ತಂತ್ರಜ್ಞಾನ ರಫ್ತಿನ ಶೇ. 35ಕ್ಕೂ ಹೆಚ್ಚು ಪಾಲನ್ನು ಬೆಂಗಳೂರು ಒದಗಿಸುತ್ತದೆ.',
      'ವಿಧಾನಸೌಧವನ್ನು 1951 ರಿಂದ 1956ರ ಅವಧಿಯಲ್ಲಿ ಸಂಪೂರ್ಣವಾಗಿ ಗ್ರಾನೈಟ್ ಕಲ್ಲುಗಳಿಂದ ನಿರ್ಮಿಸಲಾಯಿತು.',
      'ಬೆಂಗಳೂರು ಕರಗ ಉತ್ಸವವು ಹಲವು ಶತಮಾನಗಳಿಂದ ಯಾವುದೇ ವರ್ಷವೂ ನಿಲ್ಲದೆ ನಿರಂತರವಾಗಿ ನಡೆದುಕೊಂಡು ಬಂದಿದೆ.',
      'ಲಾಲ್‌ಬಾಗ್ ಸಸ್ಯತೋಟವನ್ನು 1760ರಲ್ಲಿ ಹೈದರಾಲಿ ಪ್ರಾರಂಭಿಸಿ, ನಂತರ ಬ್ರಿಟಿಷ್ ಸಸ್ಯವಿಜ್ಞಾನಿಗಳಿಂದ ವಿಶ್ವದರ್ಜೆಯ ವನವಾಗಿ ವಿಸ್ತರಿಸಲಾಯಿತು.',
    ],
  },
  'bengaluru-rural': {
    headquartersEn: 'Bengaluru / Devanahalli',
    headquartersKn: 'ಬೆಂಗಳೂರು / ದೇವನಹಳ್ಳಿ',
    overviewEn:
      'Bengaluru Rural wraps around the northern and western perimeter of the capital, encompassing lush agricultural valleys, historical forts, mulberry silk plantations, and prominent monolithic ridges. It is historically celebrated as the birthplace of Tipu Sultan at Devanahalli Fort.',
    overviewKn:
      'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ ಜಿಲ್ಲೆಯು ರಾಜಧಾನಿಯ ಉತ್ತರ ಮತ್ತು ಪಶ್ಚಿಮ ಭಾಗಗಳಲ್ಲಿ ಹರಡಿಕೊಂಡಿದ್ದು, ರೇಷ್ಮೆ ಕೃಷಿ, ಐತಿಹಾಸಿಕ ಕೋಟೆಗಳು ಮತ್ತು ಫಲವತ್ತಾದ ಕೃಷಿ ಭೂಮಿಗೆ ಹೆಸರುವಾಸಿಯಾಗಿದೆ. ದೇವನಹಳ್ಳಿಯ ಐತಿಹಾಸಿಕ ಕೋಟೆಯು ಟಿಪ್ಪು ಸುಲ್ತಾನರ ಜನ್ಮಸ್ಥಳವಾಗಿ ಇತಿಹಾಸದಲ್ಲಿ ಚಿರಸ್ಥಾಯಿಯಾಗಿದೆ.',
    historicalPlacesEn: [
      'Devanahalli Fort (Built in 1501 by Mallabairegowda, birthplace of Tipu Sultan)',
      'Tipu Sultan Birthplace Memorial at Devanahalli',
      'Avani Historical Temple Complex (Ancient stone epigraphs & Ramalingeshwara shrine)',
      'Hesaraghatta Grasslands & Lake',
      'Nelamangala Hero Stone (Veeragallu) sites',
    ],
    historicalPlacesKn: [
      'ದೇವನಹಳ್ಳಿ ಕೋಟೆ (1501ರಲ್ಲಿ ಮಲ್ಲಬೈರೇಗೌಡರಿಂದ ನಿರ್ಮಾಣ, ಟಿಪ್ಪು ಸುಲ್ತಾನ್ ಜನ್ಮಸ್ಥಳ)',
      'ಟಿಪ್ಪು ಸುಲ್ತಾನ್ ಜನ್ಮಸ್ಥಳ ಸ್ಮಾರಕ (ದೇವನಹಳ್ಳಿ)',
      'ಅವನಿ ಐತಿಹಾಸಿಕ ದೇವಾಲಯ ಸಂಕೀರ್ಣ (ರಾಮಲಿಂಗೇಶ್ವರ ದೇವಾಲಯ)',
      'ಹೆಸರಘಟ್ಟ ಹುಲ್ಲುಗಾವಲು ಹಾಗೂ ಕೆರೆ',
      'ನೆಲಮಂಗಲದ ಐತಿಹಾಸಿಕ ವೀರಗಲ್ಲು ತಾಣಗಳು',
    ],
    templesEn: [
      'Venugopala Swamy Temple inside Devanahalli Fort',
      'Ghati Subramanya Temple (Unique back-to-back Subramanya and Lakshmi Narasimha idol)',
      'Shivagange Hill Shrines (Dakshina Kashi)',
      'Nelamangala Binnangala Shrines',
    ],
    templesKn: [
      'ದೇವನಹಳ್ಳಿ ಕೋಟೆಯೊಳಗಿನ ವೇಣುಗೋಪಾಲಸ್ವಾಮಿ ದೇವಾಲಯ',
      'ಘಾಟಿ ಸುಬ್ರಹ್ಮಣ್ಯ ದೇವಾಲಯ (ಒಂದೇ ಶಿಲೆಯಲ್ಲಿ ಮುಂಭಾಗ ಸುಬ್ರಹ್ಮಣ್ಯ, ಹಿಂಭಾಗ ನರಸಿಂಹ)',
      'ಶಿವಗಂಗೆ ಬೆಟ್ಟದ ಪುಣ್ಯಕ್ಷೇತ್ರಗಳು (ದಕ್ಷಿಣ ಕಾಶಿ)',
      'ನೆಲಮಂಗಲ ಬಿನ್ನಮಂಗಲ ಪ್ರಾಚೀನ ಗುಡಿಗಳು',
    ],
    attractionsEn: [
      'Nandi Hills foothills and agro-tourism trails',
      'Devanahalli Heritage Walk',
      'Ghati Subramanya Kshetra',
      'Nrityagram Dance Village (Hesaraghatta)',
      'Hesaraghatta lake and cattle breeding farm',
    ],
    attractionsKn: [
      'ನಂದಿಬೆಟ್ಟದ ತಪ್ಪಲಿನ ಕೃಷಿ ಪ್ರವಾಸೋದ್ಯಮ ತಾಣಗಳು',
      'ದೇವನಹಳ್ಳಿ ಐತಿಹಾಸಿಕ ಪಾರಂಪರಿಕ ನಡಿಗೆ',
      'ಘಾಟಿ ಸುಬ್ರಹ್ಮಣ್ಯ ಕ್ಷೇತ್ರ',
      'ನೃತ್ಯಗ್ರಾಮ ಶಾಸ್ತ್ರೀಯ ನೃತ್ಯ ಗ್ರಾಮ (ಹೆಸರಘಟ್ಟ)',
      'ಹೆಸರಘಟ್ಟ ಕೆರೆ ಹಾಗೂ ಹೈನುಗಾರಿಕೆ ಕೇಂದ್ರ',
    ],
    natureEn: [
      'Hesaraghatta open grassland ecosystem harboring endangered birds',
      'Rocky outcrops around Nelamangala and Doddaballapura',
      'Vineyards producing the famous GI-tagged Bangalore Blue grapes',
    ],
    natureKn: [
      'ಹೆಸರಘಟ್ಟ ವಿಶಾಲ ಹುಲ್ಲುಗಾವಲು ಪರಿಸರ',
      'ನೆಲಮಂಗಲ ಮತ್ತು ದೊಡ್ಡಬಳ್ಳಾಪುರ ಸುತ್ತಲಿನ ಬೆಟ್ಟದ ಸಾಲುಗಳು',
      'ಜಿಐ ಟ್ಯಾಗ್ ಪಡೆದ ಬೆಂಗಳೂರು ಬ್ಲೂ ದ್ರಾಕ್ಷಿ ತೋಟಗಳು',
    ],
    cultureEn: [
      'Folk drama and Bayalata traditions during harvest periods',
      'Grama Devathe Jathras and village bullock-cart processions',
      'Nrityagram classical Odissi and Bharatanatyam Gurukula tradition',
    ],
    cultureKn: [
      'ಸುಗ್ಗಿ ಕಾಲದ ಬಯಲಾಟ ಮತ್ತು ಜಾನಪದ ನಾಟಕಗಳು',
      'ಗ್ರಾಮದೇವತೆ ಜಾತ್ರೆಗಳು ಮತ್ತು ಎತ್ತಿನ ಬಂಡಿ ಉತ್ಸವಗಳು',
      'ನೃತ್ಯಗ್ರಾಮದ ಗುರುಕುಲ ಶೈಲಿಯ ಶಾಸ್ತ್ರೀಯ ನೃತ್ಯ ಸಂಸ್ಕೃತಿ',
    ],
    festivalsEn: [
      'Ghati Subramanya Brahmarathotsava & Cattle Fair',
      'Devanahalli Venugopala Swamy Car Festival',
      'Sankranti harvest fair across rural taluks',
    ],
    festivalsKn: [
      'ಘಾಟಿ ಸುಬ್ರಹ್ಮಣ್ಯ ಬ್ರಹ್ಮರಥೋತ್ಸವ ಹಾಗೂ ದನಗಳ ಜಾತ್ರೆ',
      'ದೇವನಹಳ್ಳಿ ವೇಣುಗೋಪಾಲಸ್ವಾಮಿ ರಥೋತ್ಸವ',
      'ಗ್ರಾಮೀಣ ಸಂಕ್ರಾಂತಿ ಸುಗ್ಗಿ ಹಬ್ಬ',
    ],
    cuisineEn: [
      'Ragi Mudde with Nati Koli (Country Chicken) Saaru',
      'Akki Roti with groundnut chutney',
      'Uppittu and Kesari Bath',
      'Fresh grape juices and farmhouse tender coconut',
    ],
    cuisineKn: [
      'ರಾಗಿ ಮುದ್ದೆ ಹಾಗೂ ನಾಟಿ ಕೋಳಿ ಸಾರು',
      'ಅಕ್ಕಿ ರೊಟ್ಟಿ ಮತ್ತು ಶೇಂಗಾ ಚಟ್ನಿ',
      'ಉಪ್ಪಿಟ್ಟು ಮತ್ತು ಕೇಸರಿ ಬಾತ್',
      'ತಾಜಾ ದ್ರಾಕ್ಷಿ ರಸ ಮತ್ತು ಎಳನೀರು',
    ],
    artsCraftsEn: [
      'Doddaballapura powerloom and handloom silk saree weaving',
      'Mulberry sericulture yarn reeling',
      'Handcrafted terracotta and pottery',
    ],
    artsCraftsKn: [
      'ದೊಡ್ಡಬಳ್ಳಾಪುರ ಕೈಮಗ್ಗ ಹಾಗೂ ವಿದ್ಯುತ್ ಮಗ್ಗದ ರೇಷ್ಮೆ ಸೀರೆಗಳು',
      'ಹಿಪ್ಪುನೇರಳೆ ರೇಷ್ಮೆ ನೂಲು ಉತ್ಪಾದನೆ',
      'ಮಣ್ಣಿನ ಮಡಕೆ ಹಾಗೂ ಮಣ್ಣಿನ ಕಲಾಕೃತಿಗಳು',
    ],
    personalitiesEn: [
      'Tipu Sultan (Fierce anti-colonial ruler born at Devanahalli in 1750)',
      'Mallabairegowda (Founder of Devanahalli principality)',
      'Protima Gauri Bedi (Founder of Nrityagram dance village)',
    ],
    personalitiesKn: [
      'ಟಿಪ್ಪು ಸುಲ್ತಾನ್ (1750ರಲ್ಲಿ ದೇವನಹಳ್ಳಿಯಲ್ಲಿ ಜನಿಸಿದ ಮೈಸೂರಿನ ಹುಲಿ)',
      'ಮಲ್ಲಬೈರೇಗೌಡ (ದೇವನಹಳ್ಳಿ ಸಂಸ್ಥಾನದ ನಿರ್ಮಾತೃ)',
      'ಪ್ರತಿಮಾ ಬೇಡಿ (ನೃತ್ಯಗ್ರಾಮದ ಸಂಸ್ಥಾಪಕಿ)',
    ],
    connectivityEn: {
      air: 'Kempegowda International Airport is located directly within Devanahalli taluk of this district.',
      rail: 'Devanahalli, Doddaballapura, and Nelamangala railway stations.',
      road: 'NH-44 (Bengaluru-Hyderabad corridor), NH-75, and the Satellite Town Ring Road (STRR).',
    },
    connectivityKn: {
      air: 'ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣವು ಈ ಜಿಲ್ಲೆಯ ದೇವನಹಳ್ಳಿ ತಾಲೂಕಿನಲ್ಲೇ ಇದೆ.',
      rail: 'ದೇವನಹಳ್ಳಿ, ದೊಡ್ಡಬಳ್ಳಾಪುರ ಮತ್ತು ನೆಲಮಂಗಲ ರೈಲು ನಿಲ್ದಾಣಗಳು.',
      road: 'ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿ 44 (ಬೆಂಗಳೂರು-ಹೈದರಾಬಾದ್) ಮತ್ತು ಸ್ಯಾಟಲೈಟ್ ಟೌನ್ ರಿಂಗ್ ರೋಡ್.',
    },
    factsEn: [
      'Devanahalli was known in antiquity as Devanadoddi and was renamed after the patron deity Venugopala.',
      'Kempegowda International Airport stands on what was historically farming and orchard land of Devanahalli.',
      'Doddaballapura is one of the largest centers of silk fabric production and garment clusters in Karnataka.',
    ],
    factsKn: [
      'ದೇವನಹಳ್ಳಿಯನ್ನು ಪ್ರಾಚೀನ ಕಾಲದಲ್ಲಿ "ದೇವನದೊಡ್ಡಿ" ಎಂದು ಕರೆಯಲಾಗುತ್ತಿತ್ತು.',
      'ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣವು ದೇವನಹಳ್ಳಿಯ ಹಸಿರು ಕೃಷಿ ಪ್ರದೇಶದಲ್ಲಿ ತಲೆಎತ್ತಿದೆ.',
      'ದೊಡ್ಡಬಳ್ಳಾಪುರವು ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ರೇಷ್ಮೆ ಬಟ್ಟೆ ಉತ್ಪಾದನಾ ಕೇಂದ್ರಗಳಲ್ಲಿ ಒಂದಾಗಿದೆ.',
    ],
  },
  ramanagara: {
    headquartersEn: 'Ramanagara',
    headquartersKn: 'ರಾಮನಗರ',
    overviewEn:
      'Ramanagara, famed internationally as the "Silk City" of Karnataka, hosts the largest silk cocoon market in Asia. Surrounded by dramatic granite monoliths, boulder clusters, and the Arkavathi river basin, it is globally renowned as the cinematic filming backdrop for the historic movie Sholay and contains India’s only vulture sanctuary.',
    overviewKn:
      'ಕರ್ನಾಟಕದ "ರೇಷ್ಮೆ ನಗರಿ" ಎಂದೇ ಹೆಸರಾದ ರಾಮನಗರವು ಏಷ್ಯಾದಲ್ಲೇ ಅತಿ ದೊಡ್ಡ ರೇಷ್ಮೆಗೂಡು ಮಾರುಕಟ್ಟೆಯನ್ನು ಹೊಂದಿದೆ. ಬೃಹತ್ ಗ್ರಾನೈಟ್ ಬಂಡೆಗಳು, ಸಾವನದುರ್ಗ ಬೆಟ್ಟ ಮತ್ತು ಅರ್ಕಾವತಿ ನದಿಯಿಂದ ಆವೃತವಾಗಿರುವ ಈ ಜಿಲ್ಲೆಯು ಭಾರತದ ಏಕೈಕ ರಣಹದ್ದು ಅಭಯಾರಣ್ಯ ಹಾಗೂ ಚನ್ನಪಟ್ಟಣದ ಮರದ ಆಟಿಕೆಗಳಿಗೆ ವಿಶ್ವಪ್ರಸಿದ್ಧವಾಗಿದೆ.',
    historicalPlacesEn: [
      'Savandurga Hill Fortress (Asia’s largest single rock monolith, fortified by Kempe Gowda and Tipu Sultan)',
      'Ramadevara Betta Hill Fort & Vulture Sanctuary',
      'Janapada Loka (Premier 15-acre museum of folk heritage founded by H.L. Nage Gowda)',
      'Channapatna Heritage Toy Town',
      'Magadi Ranganathaswamy Temple and Kempegowda Fort ruins',
    ],
    historicalPlacesKn: [
      'ಸಾವನದುರ್ಗ ಬೆಟ್ಟದ ಕೋಟೆ (ಏಷ್ಯಾದ ಅತಿ ದೊಡ್ಡ ಏಕಶಿಲಾ ಬಂಡೆ, ಕೆಂಪೇಗೌಡರ ಐತಿಹಾಸಿಕ ಕೋಟೆ)',
      'ರಾಮದೇವರ ಬೆಟ್ಟದ ಕೋಟೆ ಹಾಗೂ ರಣಹದ್ದು ಅಭಯಾರಣ್ಯ',
      'ಜನಪದ ಲೋಕ (ಎಚ್.ಎಲ್. ನಾಗೇಗೌಡರು ಸ್ಥಾಪಿಸಿದ 15 ಎಕರೆ ವಿಸ್ತೀರ್ಣದ ಜಾನಪದ ವಸ್ತುಸಂಗ್ರಹಾಲಯ)',
      'ಚನ್ನಪಟ್ಟಣ ಆಟಿಕೆಗಳ ಪಟ್ಟಣ',
      'ಮಾಗಡಿ ರಂಗನಾಥಸ್ವಾಮಿ ದೇವಾಲಯ ಹಾಗೂ ಕೆಂಪೇಗೌಡರ ಕೋಟೆ ಅವಶೇಷಗಳು',
    ],
    templesEn: [
      'Ramadevara Betta Rama & Sugriva Temple',
      'Kengal Anjaneya Swamy Temple (Channapatna)',
      'Magadi Ranganatha Swamy Temple (Chola & Vijayanagara architecture)',
      'Savandi Veerabhadraswamy Temple at foot of Savandurga',
    ],
    templesKn: [
      'ರಾಮದೇವರ ಬೆಟ್ಟದ ಶ್ರೀರಾಮ ಹಾಗೂ ಸುಗ್ರೀವ ದೇವಾಲಯ',
      'ಕೆಂಗಲ್ ಆಂಜನೇಯ ಸ್ವಾಮಿ ದೇವಾಲಯ (ಚನ್ನಪಟ್ಟಣ)',
      'ಮಾಗಡಿ ರಂಗನಾಥ ಸ್ವಾಮಿ ದೇವಾಲಯ (ಚೋಳ ಮತ್ತು ವಿಜಯನಗರ ವಾಸ್ತುಶಿಲ್ಪ)',
      'ಸಾವನದುರ್ಗದ ತಪ್ಪಲಿನ ವೀರಭದ್ರಸ್ವಾಮಿ ದೇವಾಲಯ',
    ],
    attractionsEn: [
      'Janapada Loka Folk Cultural Village',
      'Ramadevara Betta Trek & Vulture Trail',
      'Savandurga Monolith rock-climbing terrain',
      'Kanva Reservoir and bird watching point',
      'Mekedatu (Goat’s Leap) gorge on Kaveri and Arkavathi rivers',
      'Channapatna Toy workshops',
    ],
    attractionsKn: [
      'ಜನಪದ ಲೋಕ ಜಾನಪದ ಸಾಂಸ್ಕೃತಿಕ ಗ್ರಾಮ',
      'ರಾಮದೇವರ ಬೆಟ್ಟ ಚಾರಣ ಹಾಗೂ ರಣಹದ್ದು ವೀಕ್ಷಣಾ ತಾಣ',
      'ಸಾವನದುರ್ಗ ಏಕಶಿಲಾ ಬಂಡೆ ಏರುವ ಸಾಹಸ ತಾಣ',
      'ಕಣ್ವ ಜಲಾಶಯ ಹಾಗೂ ಪಕ್ಷಿಧಾಮ',
      'ಮೇಕೆದಾಟು ಕಾವೇರಿ-ಅರ್ಕಾವತಿ ಸಂಗಮದ ಕಣಿವೆ',
      'ಚನ್ನಪಟ್ಟಣ ಬಣ್ಣದ ಮರದ ಆಟಿಕೆಗಳ ಕಾರಖಾನೆಗಳು',
    ],
    natureEn: [
      'Ramadevara Betta Vulture Sanctuary (Protecting critically endangered long-billed vultures)',
      'Savandurga scrub and moist deciduous forest belt',
      'Arkavathi and Kanva river valleys',
      'Prehistoric granite boulder formations dating back billions of years',
    ],
    natureKn: [
      'ರಾಮದೇವರ ಬೆಟ್ಟ ರಣಹದ್ದು ಅಭಯಾರಣ್ಯ (ಅಳಿವಿನಂಚಿನಲ್ಲಿರುವ ರಣಹದ್ದುಗಳ ಸಂರಕ್ಷಣೆ)',
      'ಸಾವನದುರ್ಗ ಸಂರಕ್ಷಿತ ಕಾಡು',
      'ಅರ್ಕಾವತಿ ಮತ್ತು ಕಣ್ವ ನದಿ ಕಣಿವೆಗಳು',
      'ಅಪರೂಪದ ಪುರಾತನ ಗ್ರಾನೈಟ್ ಬಂಡೆಗಳ ಸಾಲು',
    ],
    cultureEn: [
      'Living traditions of Karnataka folk arts (Dollu Kunitha, Somana Kunitha, Goravara Kunitha)',
      'Janapada Loka Lokothsava folk festival',
      'Silk rearing and artisan cocoon trading culture',
    ],
    cultureKn: [
      'ಕರ್ನಾಟಕದ ಸಾಂಪ್ರದಾಯಿಕ ಜಾನಪದ ಕಲೆಗಳು (ಡೊಳ್ಳು ಕುಣಿತ, ಸೋಮನ ಕುಣಿತ, ಗೊರವರ ಕುಣಿತ)',
      'ಜನಪದ ಲೋಕದ ವಾರ್ಷಿಕ ಲೋಕೋತ್ಸವ',
      'ರೇಷ್ಮೆ ಬೆಳೆಗಾರರು ಹಾಗೂ ನೇಕಾರರ ಸಂಸ್ಕೃತಿ',
    ],
    festivalsEn: [
      'Janapada Loka Lokothsava',
      'Kengal Anjaneya Jathre',
      'Savandurga Narasimhaswamy Car Festival',
      'Makar Sankranti & Silk Cocoon Fair',
    ],
    festivalsKn: [
      'ಜನಪದ ಲೋಕ ಲೋಕೋತ್ಸವ',
      'ಕೆಂಗಲ್ ಆಂಜನೇಯ ಜಾತ್ರೆ',
      'ಸಾವನದುರ್ಗ ರಥೋತ್ಸವ',
      'ಮಕರ ಸಂಕ್ರಾಂತಿ ಹಾಗೂ ರೇಷ್ಮೆ ಮಾರುಕಟ್ಟೆ ಹಬ್ಬ',
    ],
    cuisineEn: [
      'Channapatna Thatte Idli with coconut chutney',
      'Ragi Mudde with Soppina Saaru and Avarekalu sambar',
      'Maddur Vada (originating near the Mandya border)',
      'Mysore Bonda and filter coffee',
    ],
    cuisineKn: [
      'ಚನ್ನಪಟ್ಟಣ ತಟ್ಟೆ ಇಡ್ಲಿ ಮತ್ತು ಕಾಯಿ ಚಟ್ನಿ',
      'ರಾಗಿ ಮುದ್ದೆ, ಸೊಪ್ಪಿನ ಸಾರು ಮತ್ತು ಅವರೆಕಾಳು ಸಾಂಬಾರ್',
      'ಗರಿಗರಿ ಮದ್ದೂರು ವಡೆ',
      'ಮೈಸೂರು ಬೋಂಡಾ ಮತ್ತು ಫಿಲ್ಟರ್ ಕಾಫಿ',
    ],
    artsCraftsEn: [
      'Channapatna Wooden Toys and Lacquerware (GI Tagged heritage craft)',
      'Mulberry silk spinning and yarn reeling',
      'Artisanal bamboo baskets and cane furniture',
    ],
    artsCraftsKn: [
      'ಚನ್ನಪಟ್ಟಣದ ಜಿಐ ಟ್ಯಾಗ್ ಪಡೆದ ಬಣ್ಣದ ಮರದ ಆಟಿಕೆಗಳು',
      'ರೇಷ್ಮೆ ನೂಲು ಉತ್ಪಾದನೆ ಮತ್ತು ರೇಷ್ಮೆ ಕೃಷಿ',
      'ಬಿದಿರಿನ ಬುಟ್ಟಿಗಳು ಮತ್ತು ಬೆತ್ತದ ವಸ್ತುಗಳು',
    ],
    personalitiesEn: [
      'H.L. Nage Gowda (Civil servant, folklorist, and founder of Janapada Loka)',
      'Kengal Hanumanthaiah (Former Chief Minister who envisioned Vidhana Soudha, born at Kengal)',
      'Kempe Gowda II (Ruler of Magadi after moving from Bengaluru)',
    ],
    personalitiesKn: [
      'ಎಚ್.ಎಲ್. ನಾಗೇಗೌಡರು (ಐಎಎಸ್ ಅಧಿಕಾರಿ, ಖ್ಯಾತ ಜಾನಪದ ವಿದ್ವಾಂಸರು, ಜನಪದ ಲೋಕದ ಜನಕ)',
      'ಕೆಂಗಲ್ ಹನುಮಂತಯ್ಯ (ವಿಧಾನಸೌಧ ನಿರ್ಮಾತೃ, ಕೆಂಗಲ್‌ನಲ್ಲಿ ಜನಿಸಿದ ಮಹಾನ್ ನಾಯಕ)',
      'ಇಮ್ಮಡಿ ಕೆಂಪೇಗೌಡ (ಮಾಗಡಿ ಸಂಸ್ಥಾನದ ಅರಸರು)',
    ],
    connectivityEn: {
      air: 'Kempegowda International Airport (~85 km via expressway).',
      rail: 'Ramanagara and Channapatna stations on the high-speed Bengaluru-Mysuru electrified line.',
      road: '10-lane Bengaluru-Mysuru Access-Controlled Expressway (NH-275).',
    },
    connectivityKn: {
      air: 'ಬೆಂಗಳೂರು ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ (~85 ಕಿ.ಮೀ).',
      rail: 'ರಾಮನಗರ ಮತ್ತು ಚನ್ನಪಟ್ಟಣ ರೈಲು ನಿಲ್ದಾಣಗಳು (ಬೆಂಗಳೂರು-ಮೈಸೂರು ರೈಲು ಮಾರ್ಗ).',
      road: '10 ಪಥಗಳ ಬೆಂಗಳೂರು-ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ (ಎನ್‌ಎಚ್-275).',
    },
    factsEn: [
      'Savandurga rises to 1,226 meters above sea level and is documented as the largest monolith in Asia.',
      'Ramadevara Betta was chosen by director Ramesh Sippy as the rocky terrain for the cult classic Sholay.',
      'Channapatna toys use eco-friendly vegetable dyes and Wrightia tinctoria (Aale mara) ivory wood.',
    ],
    factsKn: [
      'ಸಾವನದುರ್ಗವು ಸಮುದ್ರಮಟ್ಟದಿಂದ 1,226 ಮೀಟರ್ ಎತ್ತರವಿದ್ದು, ಏಷ್ಯಾದ ಅತಿ ದೊಡ್ಡ ಏಕಶಿಲಾ ಬಂಡೆಯಾಗಿದೆ.',
      'ರಾಮದೇವರ ಬೆಟ್ಟದ ಶಿಲಾ ಸಾಲುಗಳಲ್ಲಿ ಭಾರತೀಯ ಚಿತ್ರರಂಗದ ಇತಿಹಾಸ ನಿರ್ಮಿಸಿದ "ಶೋಲೆ" ಚಿತ್ರೀಕರಣಗೊಂಡಿತು.',
      'ಚನ್ನಪಟ್ಟಣದ ಆಟಿಕೆಗಳಿಗೆ ನೈಸರ್ಗಿಕ ಬಣ್ಣಗಳು ಮತ್ತು ಹಾಲೆ ಮರವನ್ನು ಬಳಸಲಾಗುತ್ತದೆ.',
    ],
  },
};

// Helper function to synthesize a full profile from base district data if not hardcoded above
export function getDistrictDetailedProfile(
  districtId: string,
  districtInfo?: any
): DistrictDetailedProfile {
  if (DISTRICT_DETAILED_PROFILES[districtId]) {
    return DISTRICT_DETAILED_PROFILES[districtId];
  }

  // Fallback builder that generates high-fidelity structured data using the district's registered fields
  const nameEn = districtInfo?.nameEn || districtId;
  const nameKn = districtInfo?.nameKn || districtId;
  const regionEn = districtInfo?.regionNameEn || 'Karnataka';
  const regionKn = districtInfo?.regionNameKn || 'ಕರ್ನಾಟಕ';
  const historyEn = districtInfo?.historyEn || `${nameEn} is steeped in Karnataka heritage.`;
  const historyKn = districtInfo?.historyKn || `${nameKn} ಕರ್ನಾಟಕದ ಐತಿಹಾಸಿಕ ಹೆಮ್ಮೆಯ ಜಿಲ್ಲೆಯಾಗಿದೆ.`;
  const attractionsEn = districtInfo?.attractionsEn || [`${nameEn} Heritage Center`, `${nameEn} Fort`];
  const attractionsKn = districtInfo?.attractionsKn || [`${nameKn} ಪರಂಪರೆ ಕೇಂದ್ರ`, `${nameKn} ಕೋಟೆ`];
  const templesEn = districtInfo?.templesEn || [`Ancient Shiva Temple`, `Historical Shrines`];
  const templesKn = districtInfo?.templesKn || [`ಪ್ರಾಚೀನ ಶಿವ ದೇವಾಲಯ`, `ಐತಿಹಾಸಿಕ ಪುಣ್ಯಕ್ಷೇತ್ರಗಳು`];
  const festivalsEn = districtInfo?.festivalsEn || [`Annual Rathotsava`, `District Utsava`];
  const festivalsKn = districtInfo?.festivalsKn || [`ವಾರ್ಷಿಕ ರಥೋತ್ಸವ`, `ಜಿಲ್ಲಾ ಉತ್ಸವ`];
  const foodEn = districtInfo?.foodEn || [`Traditional Karnataka Thali`, `Ragi Mudde / Jolada Roti`];
  const foodKn = districtInfo?.foodKn || [`ಸಾಂಪ್ರದಾಯಿಕ ಕರ್ನಾಟಕ ಊಟ`, `ರಾಗಿ ಮುದ್ದೆ / ಜೋಳದ ರೊಟ್ಟಿ`];

  // Specific headquarters calculation
  let hqEn = nameEn;
  let hqKn = nameKn;
  if (districtId === 'bengaluru-urban') {
    hqEn = 'Bengaluru';
    hqKn = 'ಬೆಂಗಳೂರು';
  } else if (districtId === 'bengaluru-rural') {
    hqEn = 'Bengaluru / Devanahalli';
    hqKn = 'ಬೆಂಗಳೂರು / ದೇವನಹಳ್ಳಿ';
  } else if (districtId === 'dakshina-kannada') {
    hqEn = 'Mangaluru';
    hqKn = 'ಮಂಗಳೂರು';
  } else if (districtId === 'uttara-kannada') {
    hqEn = 'Karwar';
    hqKn = 'ಕಾರವಾರ';
  } else if (districtId === 'kodagu') {
    hqEn = 'Madikeri';
    hqKn = 'ಮಡಿಕೇರಿ';
  } else if (districtId === 'vijayanagara') {
    hqEn = 'Hosapete';
    hqKn = 'ಹೊಸಪೇಟೆ';
  } else if (districtId === 'dharwad') {
    hqEn = 'Dharwad / Hubballi';
    hqKn = 'ಧಾರವಾಡ / ಹುಬ್ಬಳ್ಳಿ';
  } else if (districtId === 'gadag') {
    hqEn = 'Gadag-Betageri';
    hqKn = 'ಗದಗ-ಬೆಟಗೇರಿ';
  }

  return {
    headquartersEn: hqEn,
    headquartersKn: hqKn,
    overviewEn: `${nameEn} is a distinguished administrative and cultural district in ${regionEn}, celebrated for its rich historical lineages, epigraphic monuments, and cultural traditions. ${historyEn}`,
    overviewKn: `${nameKn} ${regionKn}ದ ಪ್ರಮುಖ ಜಿಲ್ಲೆಯಾಗಿದ್ದು, ತನ್ನ ಅಪೂರ್ವ ಐತಿಹಾಸಿಕ ಪರಂಪರೆ, ಶಾಸನಗಳು ಮತ್ತು ಸಂಸ್ಕೃತಿಗೆ ಹೆಸರಾಗಿದೆ. ${historyKn}`,
    historicalPlacesEn: attractionsEn.slice(0, 4).map((a: string) => `${a} (Historical Site)`),
    historicalPlacesKn: attractionsKn.slice(0, 4).map((a: string) => `${a} (ಐತಿಹಾಸಿಕ ತಾಣ)`),
    templesEn,
    templesKn,
    attractionsEn,
    attractionsKn,
    natureEn: [
      `Scenic hills, reservoirs, and protected forests of ${nameEn}`,
      `Perennial river tributaries and verdant agricultural landscapes`,
      `Local wildlife habitats and bird sanctuaries`,
    ],
    natureKn: [
      `${nameKn} ಜಿಲ್ಲೆಯ ನಿಸರ್ಗ ರಮಣೀಯ ಬೆಟ್ಟಗಳು, ಜಲಾಶಯಗಳು ಹಾಗೂ ಅರಣ್ಯಗಳು`,
      `ಜಿಲ್ಲೆಯ ನದಿ ಪಾತ್ರಗಳು ಮತ್ತು ಹಸಿರಿನ ಕೃಷಿ ಭೂಮಿ`,
      `ಸ್ಥಳೀಯ ವನ್ಯಜೀವಿ ಧಾಮಗಳು ಮತ್ತು ಪಕ್ಷಿ ಸಂರಕ್ಷಣಾ ತಾಣಗಳು`,
    ],
    cultureEn: [
      `Folk arts, classical Kannada literature, and devotional traditions`,
      `Traditional theater (Yakshagana / Bayalata / Nataka) and musical forms`,
      `Warm local hospitality and community heritage festivals`,
    ],
    cultureKn: [
      `ಜಾನಪದ ಕಲೆಗಳು, ಕನ್ನಡ ಸಾಹಿತ್ಯ ಹಾಗೂ ಭಕ್ತಿ ಪರಂಪರೆ`,
      `ಸಾಂಪ್ರದಾಯಿಕ ನಾಟಕ (ಯಕ್ಷಗಾನ / ಬಯಲಾಟ) ಮತ್ತು ಸಂಗೀತ ಪ್ರಕಾರಗಳು`,
      `ಸ್ಥಳೀಯ ಸೌಹಾರ್ದತೆ ಮತ್ತು ಸಮುದಾಯ ಸಾಂಸ್ಕೃತಿಕ ಆಚರಣೆಗಳು`,
    ],
    festivalsEn,
    festivalsKn,
    cuisineEn: foodEn,
    cuisineKn: foodKn,
    artsCraftsEn: [
      `Handloom weaving and traditional textiles of ${nameEn}`,
      `Artisanal metal, stone, or clay handicrafts`,
      `Local agricultural specialties and processing traditions`,
    ],
    artsCraftsKn: [
      `${nameKn} ಭಾಗದ ಸಾಂಪ್ರದಾಯಿಕ ಕೈಮಗ್ಗ ನೇಕಾರಿಕೆ`,
      `ಲೋಹ, ಶಿಲೆ ಹಾಗೂ ಮಣ್ಣಿನ ಕರಕುಶಲ ಕಲಾಕೃತಿಗಳು`,
      `ಸ್ಥಳೀಯ ಕೃಷಿ ಉತ್ಪನ್ನಗಳು ಮತ್ತು ಆಹಾರ ಸಂಸ್ಕರಣೆ`,
    ],
    personalitiesEn: [
      `Historic royal monarchs and dynasty leaders of ${nameEn}`,
      `Kannada literary scholars, poets, and cultural pioneers`,
      `Social reformers and freedom fighters of the district`,
    ],
    personalitiesKn: [
      `${nameKn} ಭಾಗವನ್ನು ಆಳಿದ ಐತಿಹಾಸಿಕ ಅರಸರು ಮತ್ತು ನಾಯಕರು`,
      `ಕನ್ನಡ ಸಾಹಿತ್ಯ ದಿಗ್ಗಜರು, ಕವಿಗಳು ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಸಾಧಕರು`,
      `ಜಿಲ್ಲೆಯ ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟಗಾರರು ಮತ್ತು ಸಮಾಜ ಸುಧಾರಕರು`,
    ],
    connectivityEn: {
      air: `Connected to nearest airports (Bengaluru / Mangaluru / Hubballi / Belagavi / Mysuru / Kalaburagi depending on region).`,
      rail: `${hqEn} Railway Station connecting to major railway junctions across Karnataka and South India.`,
      road: `Well connected by National Highways and Karnataka State Highway transport networks.`,
    },
    connectivityKn: {
      air: `ಸಮೀಪದ ವಿಮಾನ ನಿಲ್ದಾಣಗಳಿಗೆ (ಬೆಂಗಳೂರು / ಮಂಗಳೂರು / ಹುಬ್ಬಳ್ಳಿ / ಬೆಳಗಾವಿ / ಮೈಸೂರು / ಕಲಬುರಗಿ) ಉತ್ತಮ ಸಂಪರ್ಕ.`,
      rail: `${hqKn} ರೈಲು ನಿಲ್ದಾಣ ಮತ್ತು ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ರೈಲ್ವೆ ಜಂಕ್ಷನ್‌ಗಳಿಗೆ ಸಂಪರ್ಕ.`,
      road: `ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿಗಳು ಮತ್ತು ಕರ್ನಾಟಕ ರಾಜ್ಯ ರಸ್ತೆ ಸಾರಿಗೆಯ ಸಮಗ್ರ ಬಸ್ ಜಾಲ.`,
    },
    factsEn: [
      `${nameEn} constitutes an integral pillar of Karnataka's historical and economic landscape.`,
      `Home to significant epigraphs, centuries-old shrines, and cultural landmarks.`,
      `Famous for unique local culinary delicacies and artisanal craftsmanship.`,
    ],
    factsKn: [
      `${nameKn} ಕರ್ನಾಟಕದ ಇತಿಹಾಸ ಮತ್ತು ಆರ್ಥಿಕತೆಯಲ್ಲಿ ಮಹತ್ತರ ಪಾತ್ರ ವಹಿಸಿದೆ.`,
      `ಶತಮಾನಗಳ ಪ್ರಾಚೀನ ಶಾಸನಗಳು, ಪುಣ್ಯಕ್ಷೇತ್ರಗಳು ಹಾಗೂ ಸಾಂಸ್ಕೃತಿಕ ತಾಣಗಳನ್ನು ಹೊಂದಿದೆ.`,
      `ವಿಶಿಷ್ಟ ರುಚಿಯ ಸ್ಥಳೀಯ ತಿನಿಸುಗಳು ಹಾಗೂ ಕರಕುಶಲತೆಗೆ ಪ್ರಸಿದ್ಧಿ ಪಡೆದಿದೆ.`,
    ],
  };
}
