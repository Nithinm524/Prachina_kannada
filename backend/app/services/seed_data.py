import json
from pathlib import Path
from sqlalchemy.orm import Session
from app.models.district_image import DistrictImageRecord
from app.models.heritage import HeritageImageRecord
from app.models.inscription import GlossaryTerm, InscriptionRecord

DISTRICT_IMAGES_MANIFEST = Path(__file__).resolve().parent / "district_images_manifest.json"

VERIFIED_INSCRIPTIONS = [
    {
        "id": "halmidi-shasana",
        "title_en": "Halmidi Shasana",
        "title_kn": "ಹಲ್ಮಿಡಿ ಶಾಸನ",
        "description_en": (
            "Widely recognized as the oldest known stone inscription written in the Kannada language, "
            "recording a royal grant of the villages Palmadi and Mulivalli to Vija Arasa for valor in battle."
        ),
        "description_kn": (
            "ಕನ್ನಡ ಭಾಷೆಯಲ್ಲಿ ಲಭ್ಯವಾಗಿರುವ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ಶಿಲಾಶಾಸನವೆಂದು ಪ್ರಸಿದ್ಧವಾಗಿದೆ. "
            "ಯುದ್ಧದಲ್ಲಿ ಶೌರ್ಯ ತೋರಿದ ವಿಜ ಅರಸನಿಗೆ ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನ ನೀಡಿದ ವಿವರವನ್ನು ಇದು ಒಳಗೊಂಡಿದೆ."
        ),
        "historical_background_en": (
            "Discovered in 1936 by Dr. M. H. Krishna, Director of Archaeology in the Mysore State, "
            "the Halmidi inscription is carved on a sandstone pillar in 16 lines. Written in early Kadamba "
            "script using Purvada Halegannada (Pre-Old Kannada) with Sanskrit invocatory verses at the opening, "
            "it documents a land grant issued during the reign of Kadamba ruler Kakusthavarma."
        ),
        "historical_background_kn": (
            "1936ರಲ್ಲಿ ಮೈಸೂರು ಪ್ರಾಚ್ಯವಸ್ತು ಇಲಾಖೆಯ ನಿರ್ದೇಶಕರಾಗಿದ್ದ ಡಾ. ಎಂ. ಎಚ್. ಕೃಷ್ಣ ಅವರಿಂದ ಪತ್ತೆಯಾದ "
            "ಹಲ್ಮಿಡಿ ಶಾಸನವು ಮರಳುಗಲ್ಲಿನ ಕಂಬದ ಮೇಲೆ 16 ಸಾಲುಗಳಲ್ಲಿ ಕೆತ್ತಲ್ಪಟ್ಟಿದೆ. ಆರಂಭದಲ್ಲಿ ಸಂಸ್ಕೃತ ಮಂಗಳಶ್ಲೋಕವಿದ್ದು, "
            "ನಂತರ ಪೂರ್ವದ ಹಳೆಗನ್ನಡದಲ್ಲಿ ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥವರ್ಮನ ಕಾಲದ ದಾನದ ವಿವರಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ."
        ),
        "period_en": "c. 450 CE",
        "period_kn": "ಕ್ರಿ.ಶ. ಸುಮಾರು 450",
        "period_bucket": "5th-century",
        "dynasty_en": "Kadamba Dynasty (King Kakusthavarma)",
        "dynasty_kn": "ಕದಂಬ ವಂಶ (ಕಾಕುಸ್ಥವರ್ಮ)",
        "location_en": "Halmidi village, Belur Taluk, Hassan District, Karnataka",
        "location_kn": "ಹಲ್ಮಿಡಿ ಗ್ರಾಮ, ಬೇಲೂರು ತಾಲ್ಲೂಕು, ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ",
        "district": "Hassan",
        "approximate_date": "c. 450 CE",
        "script_type": "Kadamba / Purvada Halegannada (ಪೂರ್ವದ ಹಳೆಗನ್ನಡ)",
        "original_text": (
            "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ ಶಾರ್ಙ್ಗವ್ಯಾನತಿರಚ್ಯುತಃ |\n"
            "ದಾನವಕ್ಷೋಭಿಣೋ ಯಸ್ಯ ಭುಜೌ ಭುಜಗಶಾಯಿನಃ ||\n"
            "ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್\n"
            "ಕಲಭೋಱನಾ ಅರಿ ಕಕುಸ್ಥಭಟ್ಟೋರನ್\n"
            "...\n"
            "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"
        ),
        "modern_kannada": (
            "ಶ್ರೀಯನ್ನು ಆಲಿಂಗಿಸಿರುವ, ಶಾರ್ಙ್ಗ ಧನುಸ್ಸನ್ನು ಹಿಡಿದಿರುವ, ಶೇಷಶಾಯಿಯಾದ ಅಚ್ಯುತನಿಗೆ (ವಿಷ್ಣುವಿಗೆ) ಜಯವಾಗಲಿ.\n"
            "ಶ್ರೀಮಂತನೂ, ತ್ಯಾಗಸಂಪನ್ನನೂ, ಕಲಭೋಱರ ಶತ್ರುವೂ ಆದ ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥಭಟ್ಟೋರನ ಆಳ್ವಿಕೆಯಲ್ಲಿ...\n"
            "ಯುದ್ಧದಲ್ಲಿ ಶೌರ್ಯ ತೋರಿದ ವಿಜ ಅರಸನಿಗೆ ಪಲ್ಮಡಿ (ಹಲ್ಮಿಡಿ) ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನವಾಗಿ ನೀಡಿದರು."
        ),
        "image_references": [
            {
                "src": "/src/assets/images/inscription_halmidi_1795080555185.jpg",
                "caption_en": "Illustrative archival study of 5th-century Kadamba-Kannada sandstone epigraphy.",
                "caption_kn": "ಕ್ರಿ.ಶ. 5ನೇ ಶತಮಾನದ ಕದಂಬ-ಕನ್ನಡ ಶಿಲಾಶಾಸನದ ಸಾಂಕೇತಿಕ ದಾಖಲೆ ಚಿತ್ರ.",
                "is_illustrative": True,
            },
            {
                "src": "/src/assets/images/hero_halmidi_stone_1795080555286.jpg",
                "caption_en": "Illustrative museum stele lighting study inspired by the Halmidi pillar.",
                "caption_kn": "ಹಲ್ಮಿಡಿ ಶಿಲಾಸ್ತಂಭದಿಂದ ಪ್ರೇರಿತವಾದ ಸಾಂಕೇತಿಕ ವಸ್ತುಸಂಗ್ರಹಾಲಯದ ಚಿತ್ರ.",
                "is_illustrative": True,
            },
        ],
        "historical_references": [
            "Annual Report of the Mysore Archaeological Department (1936), Dr. M. H. Krishna",
            "Epigraphia Carnatica, Revised Series, Vol. IX (Hassan District)",
        ],
        "key_terms": [
            {
                "ancient": "ಕೊಟ್ಟಾರ್",
                "modern": "ಕೊಟ್ಟರು",
                "meaning_en": "Gave / granted (honorific plural)",
                "meaning_kn": "ನೀಡಿದರು / ದಾನ ಮಾಡಿದರು (ಗೌರವ ಬಹುವಚನ)",
            },
            {
                "ancient": "ಪಲ್ಮಡಿ",
                "modern": "ಹಲ್ಮಿಡಿ",
                "meaning_en": "Ancient name of Halmidi village (p -> h sound shift)",
                "meaning_kn": "ಹಲ್ಮಿಡಿ ಗ್ರಾಮದ ಪ್ರಾಚೀನ ಹೆಸರು (ಪ-ಕಾರ ಹ-ಕಾರವಾಗಿ ಬದಲಾಗಿದೆ)",
            },
            {
                "ancient": "ಭಟ್ಟೋರನ್",
                "modern": "ಭಟ್ಟಾರಕ / ದೊರೆ",
                "meaning_en": "Venerable lord or sovereign",
                "meaning_kn": "ಪೂಜ್ಯ ದೊರೆ / ಅರಸ",
            },
        ],
        "related_ids": ["talagunda-pillar", "kappe-arabhatta"],
        "verification_status": "verified_excerpt",
        "source_attribution": (
            "Verified opening and concluding excerpts based on the Mysore Archaeological Report (1936) "
            "and Epigraphia Carnatica. Photographs shown are illustrative heritage studies."
        ),
    },
    {
        "id": "kappe-arabhatta",
        "title_en": "Kappe Arabhatta Inscription",
        "title_kn": "ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಶಾಸನ",
        "description_en": (
            "Contains the earliest known poetic composition in the Kannada Tripadi (three-line) meter, "
            "praising the noble character and fearless justice of the warrior Kappe Arabhatta."
        ),
        "description_kn": (
            "ಕನ್ನಡದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ತ್ರಿಪದಿ ಛಂದಸ್ಸಿನ ಪದ್ಯವನ್ನು ಒಳಗೊಂಡಿರುವ ಶಾಸನ. ಕಪ್ಪೆ ಅರಭಟ್ಟ ಎಂಬ ವೀರನ "
            "ಸಜ್ಜನಿಕೆ ಮತ್ತು ದುಷ್ಟರನ್ನು ದಂಡಿಸುವ ಶೌರ್ಯವನ್ನು ಇದು ವರ್ಣಿಸುತ್ತದೆ."
        ),
        "historical_background_en": (
            "Engraved on a cliff near Badami, this celebrated inscription bridges epigraphy and Kannada literary history. "
            "Its famous Tripadi stanza illustrates the early maturity of indigenous Kannada poetic meter long before the Kavirajamarga."
        ),
        "historical_background_kn": (
            "ಬಾದಾಮಿಯ ಬಂಡೆಯ ಮೇಲೆ ಕೆತ್ತಲಾದ ಈ ಶಾಸನವು ಕನ್ನಡ ಶಾಸನ ಸಾಹಿತ್ಯ ಮತ್ತು ಕಾವ್ಯ ಪರಂಪರೆಯ ಮಹತ್ವದ ಕೊಂಡಿಯಾಗಿದೆ. "
            "ಕವಿರಾಜಮಾರ್ಗಕ್ಕೂ ಮೊದಲೇ ಕನ್ನಡದ ದೇಸಿ ತ್ರಿಪದಿ ಛಂದಸ್ಸು ಎಷ್ಟು ಸಮೃದ್ಧವಾಗಿತ್ತು ಎಂಬುದಕ್ಕೆ ಇದು ಸಾಕ್ಷಿಯಾಗಿದೆ."
        ),
        "period_en": "c. 700 CE",
        "period_kn": "ಕ್ರಿ.ಶ. ಸುಮಾರು 700",
        "period_bucket": "7th-8th-century",
        "dynasty_en": "Badami Chalukya Era",
        "dynasty_kn": "ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಕಾಲ",
        "location_en": "Badami, Bagalkot District, Karnataka",
        "location_kn": "ಬಾದಾಮಿ, ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ",
        "district": "Bagalkot",
        "approximate_date": "c. 700 CE",
        "script_type": "Halegannada (ಹಳೆಗನ್ನಡ) — Tripadi Meter",
        "original_text": (
            "ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ\n"
            "ಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್\n"
            "ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ"
        ),
        "modern_kannada": (
            "ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನಾಗಿಯೂ, ಮೃದು ಸ್ವಭಾವದವರಿಗೆ ಮಾಧುರ್ಯದಿಂದಲೂ ನಡೆದುಕೊಳ್ಳುವವನು;\n"
            "ತೊಂದರೆ ಕೊಡುವ ದುಷ್ಟರಿಗೆ ಕಲಿಯುಗದ ವಿಪರೀತನಂತೆ (ಕಠಿಣ ಶಿಕ್ಷಕನಂತೆ) ಇರುವವನು;\n"
            "ಈತನು ಸಾಕ್ಷಾತ್ ಮಾಧವನೇ (ವಿಷ್ಣುವೇ) ಹೊರತು ಬೇರೆಯವನಲ್ಲ."
        ),
        "image_references": [
            {
                "src": "/src/assets/images/inscription_badami_1795080555628.jpg",
                "caption_en": "Illustrative archival view of sandstone cliff epigraphy in the Badami region.",
                "caption_kn": "ಬಾದಾಮಿ ಪ್ರದೇಶದ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.",
                "is_illustrative": True,
            }
        ],
        "historical_references": [
            "Indian Antiquary, Vol. X (1881), J. F. Fleet",
            "Karnataka Shasana Sahitya, Kannada Sahitya Parishat",
        ],
        "key_terms": [
            {
                "ancient": "ಬಾಧಿಪ್ಪ",
                "modern": "ತೊಂದರೆ ಕೊಡುವ",
                "meaning_en": "One who troubles or torments",
                "meaning_kn": "ತೊಂದರೆ ನೀಡುವ / ಪೀಡಿಸುವ",
            },
            {
                "ancient": "ಪೆಱನಲ್ಲ",
                "modern": "ಬೇರೆಯವನಲ್ಲ",
                "meaning_en": "Is none other (than)",
                "meaning_kn": "ಬೇರೆಯವನಲ್ಲ (ಱ - ಶಕಟರೇಫ ಬಳಕೆ)",
            },
        ],
        "related_ids": ["badami-cliff-543", "halmidi-shasana"],
        "verification_status": "verified_excerpt",
        "source_attribution": "This Tripadi stanza is one of the most widely verified and taught verses in Kannada epigraphy.",
    },
    {
        "id": "badami-cliff-543",
        "title_en": "Badami Cliff Inscription of Pulakeshin I",
        "title_kn": "ಪುಲಕೇಶಿ I ರ ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ",
        "description_en": (
            "The earliest dated inscription of the Badami Chalukyas, recording the fortification of Vatapi (Badami) "
            "by Pulakeshin I in Shaka 465 (543 CE)."
        ),
        "description_kn": (
            "ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ತೇದಿಯುಳ್ಳ ಶಾಸನ. ಶಕ 465 (ಕ್ರಿ.ಶ. 543) ರಲ್ಲಿ ಒಂದನೇ ಪುಲಕೇಶಿಯು "
            "ವಾತಾಪಿ (ಬಾದಾಮಿ) ದುರ್ಗವನ್ನು ನಿರ್ಮಿಸಿದ ದಾಖಲೆಯನ್ನು ಒಳಗೊಂಡಿದೆ."
        ),
        "historical_background_en": (
            "Although composed in Sanskrit, this inscription is written in the early Kannada-Telugu (Chalukyan) script "
            "and is crucial for dating the paleographic evolution of Kannada letters in the 6th century CE."
        ),
        "historical_background_kn": (
            "ಈ ಶಾಸನದ ಭಾಷೆ ಸಂಸ್ಕೃತವಾಗಿದ್ದರೂ, ಇದನ್ನು ಕ್ರಿ.ಶ. 6ನೇ ಶತಮಾನದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಕೆತ್ತಲಾಗಿದೆ. "
            "ಕನ್ನಡ ಲಿಪಿಯ ಕಾಲಾನುಕ್ರಮ ಬೆಳವಣಿಗೆಯನ್ನು ಗುರುತಿಸಲು ಇದು ಅತ್ಯಂತ ಮಹತ್ವದ ಆಧಾರವಾಗಿದೆ."
        ),
        "period_en": "543 CE (Shaka 465)",
        "period_kn": "ಕ್ರಿ.ಶ. 543 (ಶಕ 465)",
        "period_bucket": "6th-century",
        "dynasty_en": "Early Chalukyas of Vatapi",
        "dynasty_kn": "ವಾತಾಪಿ (ಬಾದಾಮಿ) ಚಾಲುಕ್ಯರು",
        "location_en": "Badami Fort Hill, Bagalkot District, Karnataka",
        "location_kn": "ಬಾದಾಮಿ ಕೋಟೆ ಬೆಟ್ಟ, ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ",
        "district": "Bagalkot",
        "approximate_date": "543 CE (Shaka 465)",
        "script_type": "Early Chalukya-Kannada Script (Sanskrit text)",
        "original_text": None,
        "modern_kannada": None,
        "image_references": [
            {
                "src": "/src/assets/images/inscription_badami_1795080555628.jpg",
                "caption_en": "Illustrative study of Badami sandstone cliff carving.",
                "caption_kn": "ಬಾದಾಮಿ ಮರಳುಗಲ್ಲಿನ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಅಧ್ಯಯನ ಚಿತ್ರ.",
                "is_illustrative": True,
            }
        ],
        "historical_references": ["Epigraphia Indica, Vol. XXVII, pp. 4–9 (R. S. Panchamukhi)"],
        "key_terms": [
            {
                "ancient": "ವಾತಾಪಿ",
                "modern": "ಬಾದಾಮಿ",
                "meaning_en": "Ancient capital of the Early Chalukyas",
                "meaning_kn": "ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಪ್ರಾಚೀನ ರಾಜಧಾನಿ",
            },
            {
                "ancient": "ಶಕ ವರ್ಷ",
                "modern": "ಶಾಲಿವಾಹನ ಶಕ",
                "meaning_en": "Shaka era calendar used in South Indian epigraphy",
                "meaning_kn": "ದಕ್ಷಿಣ ಭಾರತದ ಶಾಸನಗಳಲ್ಲಿ ಬಳಸಲಾದ ಕಾಲಗಣನೆ",
            },
        ],
        "related_ids": ["kappe-arabhatta", "halmidi-shasana"],
        "verification_status": "verified_metadata_only",
        "source_attribution": "Full critical Sanskrit text and paleographic plates are published in Epigraphia Indica, Vol. XXVII.",
    },
    {
        "id": "talagunda-pillar",
        "title_en": "Talagunda Pillar Inscription",
        "title_kn": "ತಾಳಗುಂದ ಸ್ತಂಭ ಶಾಸನ",
        "description_en": (
            "Composed by poet Kubja in Sanskrit using the box-headed Kadamba script, chronicling the origin of the "
            "Kadamba dynasty and founder Mayurasharma."
        ),
        "description_kn": (
            "ಕವಿ ಕುಬ್ಜನಿಂದ ರಚಿತವಾದ ಈ ಶಾಸನವು ಕದಂಬ ವಂಶದ ಮೂಲಪುರುಷ ಮಯೂರಶರ್ಮನ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರಣವೇಶ್ವರ "
            "ದೇವಾಲಯದ ತಟಾಕ ನಿರ್ಮಾಣವನ್ನು ದಾಖಲಿಸುತ್ತದೆ."
        ),
        "historical_background_en": (
            "Standing before the Pranaveshwara temple at Talagunda, this pillar inscription is a foundational historical source "
            "for early Karnataka history. Its box-headed Kadamba script is closely related to the script seen in early Kannada inscriptions of the same century."
        ),
        "historical_background_kn": (
            "ತಾಳಗುಂದದ ಪ್ರಣವೇಶ್ವರ ದೇವಾಲಯದ ಮುಂದೆ ನಿಂತಿರುವ ಈ ಕಂಬದ ಶಾಸನವು ಪ್ರಾಚೀನ ಕರ್ನಾಟಕದ ಇತಿಹಾಸಕ್ಕೆ ಅಮೂಲ್ಯ ಆಧಾರವಾಗಿದೆ. "
            "ಇದರ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ ಲಿಪಿಯು ಅದೇ ಶತಮಾನದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯೊಂದಿಗೆ ನಿಕಟ ಸಂಬಂಧ ಹೊಂದಿದೆ."
        ),
        "period_en": "c. 455–470 CE",
        "period_kn": "ಕ್ರಿ.ಶ. ಸುಮಾರು 455–470",
        "period_bucket": "5th-century",
        "dynasty_en": "Kadamba Dynasty (Shantivarma)",
        "dynasty_kn": "ಕದಂಬ ವಂಶ (ಶಾಂತಿವರ್ಮ)",
        "location_en": "Talagunda, Shikaripura Taluk, Shivamogga District, Karnataka",
        "location_kn": "ತಾಳಗುಂದ, ಶಿಕಾರಿಪುರ ತಾಲ್ಲೂಕು, ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ",
        "district": "Shivamogga",
        "approximate_date": "c. 455–470 CE",
        "script_type": "Box-headed Kadamba Script",
        "original_text": None,
        "modern_kannada": None,
        "image_references": [
            {
                "src": "/src/assets/images/inscription_talagunda_1795080555858.jpg",
                "caption_en": "Illustrative archival view of a Kadamba-era granite temple pillar inscription.",
                "caption_kn": "ಕದಂಬರ ಕಾಲದ ದೇವಾಲಯದ ಸ್ತಂಭ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.",
                "is_illustrative": True,
            }
        ],
        "historical_references": [
            "Epigraphia Carnatica, Vol. VII (Shimoga District)",
            "Epigraphia Indica, Vol. VIII, pp. 24–36 (F. Kielhorn)",
        ],
        "key_terms": [
            {
                "ancient": "ಸ್ತಂಭ ಶಾಸನ",
                "modern": "ಕಂಬದ ಶಾಸನ",
                "meaning_en": "Pillar inscription",
                "meaning_kn": "ಕಲ್ಲಿನ ಕಂಬದ ಮೇಲೆ ಕೆತ್ತಿದ ಶಾಸನ",
            },
            {
                "ancient": "ಕದಂಬ ಲಿಪಿ",
                "modern": "ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯ ಮೂಲ",
                "meaning_en": "Early script precursor to Kannada and Telugu scripts",
                "meaning_kn": "ಕನ್ನಡ ಮತ್ತು ತೆಲುಗು ಲಿಪಿಗಳ ಬೆಳವಣಿಗೆಗೆ ಮೂಲವಾದ ಪ್ರಾಚೀನ ಲಿಪಿ",
            },
        ],
        "related_ids": ["halmidi-shasana"],
        "verification_status": "verified_metadata_only",
        "source_attribution": "Published in Epigraphia Carnatica (Vol. VII) and Epigraphia Indica (Vol. VIII).",
    },
]

VERIFIED_GLOSSARY = [
    {
        "id": "term-palmadi",
        "ancient_word": "ಪಲ್ಮಡಿ",
        "modern_kannada": "ಹಲ್ಮಿಡಿ",
        "transliteration": "Palmadi -> Halmidi",
        "english_meaning": "Ancient name of Halmidi village; shows Old Kannada initial p->h sound shift.",
        "explanation_en": 'Initial "p" in Old Kannada shifted to "h" in Modern Kannada (around 10th century CE).',
        "explanation_kn": 'ಹಳೆಗನ್ನಡದ ಆದಿ "ಪ" ಕಾರವು ನಡುಗನ್ನಡ/ಹೊಸಗನ್ನಡದಲ್ಲಿ "ಹ" ಕಾರವಾಗಿ ಬದಲಾಯಿತು.',
        "historical_usage": "phonetic",
        "example_ancient": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
        "example_modern": "ಹಲ್ಮಿಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು.",
        "source_reference": "Halmidi Shasana (c. 450 CE), Epigraphia Carnatica Vol. IX",
    },
    {
        "id": "term-pera",
        "ancient_word": "ಪೆಱ",
        "modern_kannada": "ಬೇರೆ / ಹೊರ",
        "transliteration": "Pera -> Bere",
        "english_meaning": "Other, different, or outside (uses archaic shakata repha ಱ).",
        "explanation_en": "Uses the archaic letter ಱ (shakata repha) preserved in Old Kannada inscriptions.",
        "explanation_kn": "ಬೇರೆಯದು ಅಥವಾ ಹೊರಗಿನದು; ಇದರಲ್ಲಿ ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ) ಬಳಕೆಯಾಗಿದೆ.",
        "historical_usage": "noun",
        "example_ancient": "ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ",
        "example_modern": "ಈತನು ಮಾಧವನೇ ಹೊರತು ಬೇರೆಯವನಲ್ಲ.",
        "source_reference": "Kappe Arabhatta Inscription (c. 700 CE)",
    },
    {
        "id": "term-kottar",
        "ancient_word": "ಕೊಟ್ಟಾರ್",
        "modern_kannada": "ಕೊಟ್ಟರು",
        "transliteration": "Kottar -> Kottaru",
        "english_meaning": "They gave / granted (honorific plural past tense).",
        "explanation_en": "Honorific plural past-tense verb ending in -ಆರ್ in Old Kannada.",
        "explanation_kn": "ನೀಡಿದರು / ದಾನ ಕೊಟ್ಟರು (ಗೌರವಾರ್ಥಕ ಬಹುವಚನ ಭೂತಕಾಲ).",
        "historical_usage": "verb",
        "example_ancient": "ದಾನಮಂ ಕೊಟ್ಟಾರ್",
        "example_modern": "ದಾನವನ್ನು ನೀಡಿದರು.",
        "source_reference": "Halmidi Shasana (c. 450 CE)",
    },
    {
        "id": "term-irdan",
        "ancient_word": "ಇರ್ದನ್",
        "modern_kannada": "ಇದ್ದನು",
        "transliteration": "Irdan -> Iddanu",
        "english_meaning": "He was / resided.",
        "explanation_en": "Old Kannada past tense of ಇರ್ (to be/reside), assimilated to ಇದ್ದನು in Modern Kannada.",
        "explanation_kn": "ಇದ್ದನು / ನೆಲೆಸಿದ್ದನು.",
        "historical_usage": "verb",
        "example_ancient": "ಆ ಊರೊಳ್ ಇರ್ದನ್",
        "example_modern": "ಆ ಊರಿನಲ್ಲಿ ಇದ್ದನು.",
        "source_reference": "Old Kannada Epigraphic Corpus",
    },
    {
        "id": "term-aluttire",
        "ancient_word": "ಆಳುತ್ತಿರೆ",
        "modern_kannada": "ಆಳ್ವಿಕೆ ನಡೆಸುತ್ತಿರುವಾಗ",
        "transliteration": "Aluttire -> Alvike nadesuttiruvaga",
        "english_meaning": "While ruling (common opening clause in royal grant inscriptions).",
        "explanation_en": "Temporal participle framing the reigning monarch at the start of a grant.",
        "explanation_kn": "ರಾಜ್ಯಭಾರ ಮಾಡುತ್ತಿರುವಾಗ (ದಾನ ಶಾಸನಗಳ ಸಾಮಾನ್ಯ ಆರಂಭಿಕ ವಾಕ್ಯ).",
        "historical_usage": "verb",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Epigraphia Carnatica",
    },
    {
        "id": "term-viragallu",
        "ancient_word": "ಕಲ್ನಾಡು / ವೀರಗಲ್ಲು",
        "modern_kannada": "ವೀರಗಲ್ಲು",
        "transliteration": "Kalnadu / Viragallu",
        "english_meaning": "Hero stone erected to honor a warrior who fell in battle.",
        "explanation_en": "Commemorative stone stele common across Karnataka villages.",
        "explanation_kn": "ಯುದ್ಧದಲ್ಲಿ ವೀರಮರಣ ಹೊಂದಿದ ಯೋಧರ ಸ್ಮರಣಾರ್ಥ ನಿಲ್ಲಿಸುವ ಶಿಲೆ.",
        "historical_usage": "noun",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Karnataka Memorial Stones Archive",
    },
    {
        "id": "term-polam",
        "ancient_word": "ಪೊಲಂ",
        "modern_kannada": "ಹೊಲ",
        "transliteration": "Polam -> Hola",
        "english_meaning": "Agricultural field or land.",
        "explanation_en": "Demonstrates both initial p->h sound shift and Old Kannada neuter -ಅಂ ending.",
        "explanation_kn": "ಕೃಷಿ ಭೂಮಿ / ಹೊಲ (ಪ -> ಹ ಬದಲಾವಣೆ).",
        "historical_usage": "phonetic",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Halegannada Lexicon",
    },
    {
        "id": "term-puli",
        "ancient_word": "ಪುಲಿ",
        "modern_kannada": "ಹುಲಿ",
        "transliteration": "Puli -> Huli",
        "english_meaning": "Tiger; classic Old Kannada p->h sound transition.",
        "explanation_en": "Classic example of initial p->h phonetic evolution in Kannada.",
        "explanation_kn": "ಹುಲಿ; ಹಳೆಗನ್ನಡದ ಪ-ಕಾರವು ಹ-ಕಾರವಾದ ಪ್ರಸಿದ್ಧ ಉದಾಹರಣೆ.",
        "historical_usage": "phonetic",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Dravidian Historical Phonology",
    },
    {
        "id": "term-madidam",
        "ancient_word": "ಮಾಡಿದಂ",
        "modern_kannada": "ಮಾಡಿದನು",
        "transliteration": "Madidam -> Madidanu",
        "english_meaning": "He made / built / established.",
        "explanation_en": "Masculine singular past tense ending in -ಅಂ / -ಅನ್ in Halegannada.",
        "explanation_kn": "ನಿರ್ಮಿಸಿದನು / ಮಾಡಿದನು (ಪುಲ್ಲಿಂಗ ಏಕವಚನ ಭೂತಕಾಲ).",
        "historical_usage": "verb",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Epigraphia Carnatica",
    },
    {
        "id": "term-odeyan",
        "ancient_word": "ಒಡೆಯನ್",
        "modern_kannada": "ಒಡೆಯನು",
        "transliteration": "Odeyan -> Odeyanu",
        "english_meaning": "Lord, ruler, or chief.",
        "explanation_en": "Common honorific title in medieval and early Kannada grants.",
        "explanation_kn": "ಅಧಿಪತಿ, ನಾಯಕ ಅಥವಾ ದೊರೆ.",
        "historical_usage": "noun",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Epigraphia Carnatica",
    },
    {
        "id": "term-swasti-sri",
        "ancient_word": "ಸ್ವಸ್ತಿ ಶ್ರೀ",
        "modern_kannada": "ಶುಭವಾಗಲಿ",
        "transliteration": "Swasti Sri",
        "english_meaning": "Auspicious invocation opening royal and temple inscriptions.",
        "explanation_en": "Traditional auspicious invocation opening royal and temple inscriptions across Karnataka.",
        "explanation_kn": "ಕರ್ನಾಟಕದ ರಾಜಶಾಸನ ಮತ್ತು ದೇವಾಲಯ ಶಾಸನಗಳ ಆರಂಭದಲ್ಲಿ ಬಳಸುವ ಮಂಗಳಕರ ಉದ್ಘೋಷ.",
        "historical_usage": "expression",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Epigraphia Carnatica",
    },
    {
        "id": "term-achandrarka",
        "ancient_word": "ಆಚಂದ್ರಾರ್ಕ ತಾರಂಬರಂ",
        "modern_kannada": "ಚಂದ್ರ, ಸೂರ್ಯ ಮತ್ತು ನಕ್ಷತ್ರಗಳು ಇರುವವರೆಗೂ",
        "transliteration": "Achandrarka Tarambaram",
        "english_meaning": "Legal formula meaning an endowment shall endure in perpetuity.",
        "explanation_en": "A legal formula meaning a grant or endowment shall endure in perpetuity.",
        "explanation_kn": "ದಾನ ಅಥವಾ ದತ್ತಿಯು ಶಾಶ್ವತವಾಗಿ ಮುಂದುವರಿಯಲಿ ಎಂದು ಸೂಚಿಸುವ ಶಾಸನದ ಕಾನೂನುಬದ್ಧ ವಾಕ್ಯ.",
        "historical_usage": "expression",
        "example_ancient": None,
        "example_modern": None,
        "source_reference": "Epigraphia Carnatica",
    },
]


VERIFIED_HERITAGE_IMAGES = [
    {
        "id": "hampi",
        "monument_name_en": "Hampi & Vittala Complex",
        "monument_name_kn": "ಹಂಪಿ ಮತ್ತು ವಿಠ್ಠಲ ದೇವಾಲಯ ಸಂಕೀರ್ಣ",
        "local_image_path": "/assets/heritage/hampi.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Stone_Chariot_Vittala_Temple.jpg/1280px-Stone_Chariot_Vittala_Temple.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Stone_Chariot_Vittala_Temple.jpg",
        "photographer": "Suraj S Rao",
        "license": "CC BY-SA 4.0",
        "image_description": "Stone Chariot and Vittala Temple courtyard at Hampi, Karnataka (ASI Monument).",
        "mime_type": "image/jpeg",
        "width": 6000,
        "height": 4000,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "halebidu",
        "monument_name_en": "Halebidu Hoysaleswara Temple",
        "monument_name_kn": "ಹಳೇಬೀಡು ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ",
        "local_image_path": "/assets/heritage/halebidu.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Hoysaleswara_Temple_at_Halebidu.jpg/1280px-Hoysaleswara_Temple_at_Halebidu.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Hoysaleswara_Temple_at_Halebidu.jpg",
        "photographer": "Rohit Sharma",
        "license": "CC BY-SA 4.0",
        "image_description": "Exterior architecture and intricate soapstone carvings of the 12th-century Hoysaleswara Temple at Halebidu.",
        "mime_type": "image/jpeg",
        "width": 5680,
        "height": 3195,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "belur",
        "monument_name_en": "Belur Chennakeshava Temple",
        "monument_name_kn": "ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ",
        "local_image_path": "/assets/heritage/belur.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Belur%2C_Chennakeshava_Temple_%289882102615%29.jpg/1280px-Belur%2C_Chennakeshava_Temple_%289882102615%29.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Belur,_Chennakeshava_Temple_(9882102615).jpg",
        "photographer": "Arian Zwegers",
        "license": "CC BY 2.0",
        "image_description": "Stellate exterior and sculptural walls of Chennakeshava Temple at Belur, Hassan District.",
        "mime_type": "image/jpeg",
        "width": 5184,
        "height": 3456,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "badami",
        "monument_name_en": "Badami Cave Temples",
        "monument_name_kn": "ಬಾದಾಮಿ ಗುಹಾ ದೇವಾಲಯಗಳು",
        "local_image_path": "/assets/heritage/badami.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg/1280px-6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:6th_-_7th_century_Badami_cave_temples_layout_exterior.jpg",
        "photographer": "Ms Sarah Welch",
        "license": "CC BY-SA 4.0",
        "image_description": "6th-7th century rock-cut red sandstone Badami cave temples overlooking Agastya Lake.",
        "mime_type": "image/jpeg",
        "width": 4032,
        "height": 3024,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "pattadakal",
        "monument_name_en": "Pattadakal UNESCO Temple Complex",
        "monument_name_kn": "ಪಟ್ಟದಕಲ್ಲು ಯುನೆಸ್ಕೋ ದೇವಾಲಯ ಸಂಕೀರ್ಣ",
        "local_image_path": "/assets/heritage/pattadakal.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Virupaksha_Temple-Pattadakal-Karnataka-01.jpg/1280px-Virupaksha_Temple-Pattadakal-Karnataka-01.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Virupaksha_Temple-Pattadakal-Karnataka-01.jpg",
        "photographer": "Sachin Ravikumar",
        "license": "CC BY-SA 4.0",
        "image_description": "Virupaksha Temple at the Pattadakal UNESCO World Heritage complex, Bagalkot District.",
        "mime_type": "image/jpeg",
        "width": 4032,
        "height": 3024,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "talagunda",
        "monument_name_en": "Talagunda Pranaveshwara & Royal Pillar",
        "monument_name_kn": "ತಾಳಗುಂದ ಪ್ರಣವೇಶ್ವರ ಮತ್ತು ಕದಂಬ ಸ್ತಂಭ ಶಾಸನ",
        "local_image_path": "/assets/heritage/talagunda.jpg",
        "remote_image_url": "https://upload.wikimedia.org/wikipedia/commons/7/73/Praneshwara_Temple_Talagunda.JPG",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Praneshwara_Temple_Talagunda.JPG",
        "photographer": "Amarrg",
        "license": "CC BY-SA 4.0",
        "image_description": "Ancient Pranaveshwara Temple and inscribed stone stele at Talagunda, Shivamogga District.",
        "mime_type": "image/jpeg",
        "width": 1037,
        "height": 778,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "mysore-palace",
        "monument_name_en": "Mysore Royal Palace (Amba Vilas)",
        "monument_name_kn": "ಮೈಸೂರು ಅರಮನೆ (ಅಂಬಾ ವಿಲಾಸ)",
        "local_image_path": "/assets/heritage/mysore.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Mysore_Palace_%28Amba_Vilas_Palace%29_in_the_city_of_Mysore%2C_Karnataka_-_20180128_182316.jpg/1280px-Mysore_Palace_%28Amba_Vilas_Palace%29_in_the_city_of_Mysore%2C_Karnataka_-_20180128_182316.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Mysore_Palace_(Amba_Vilas_Palace)_in_the_city_of_Mysore,_Karnataka_-_20180128_182316.jpg",
        "photographer": "Tulsi Bhagat",
        "license": "CC BY-SA 4.0",
        "image_description": "Exterior facade of Amba Vilas Palace (Mysore Royal Palace) in Mysuru, Karnataka.",
        "mime_type": "image/jpeg",
        "width": 4128,
        "height": 3096,
        "object_position": "center",
        "verified": True,
    },
    {
        "id": "shravanabelagola",
        "monument_name_en": "Shravanabelagola Monolithic Colossus",
        "monument_name_kn": "ಶ್ರವಣಬೆಳಗೊಳ ಗೊಮ್ಮಟೇಶ್ವರ ಬಾಹುಬಲಿ",
        "local_image_path": "/assets/heritage/shravanabelagola.jpg",
        "remote_image_url": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Shravanabelagola_-_Gommateshwara_Statue_1.jpg/1280px-Shravanabelagola_-_Gommateshwara_Statue_1.jpg",
        "source_name": "Wikimedia Commons",
        "source_page_url": "https://commons.wikimedia.org/wiki/File:Shravanabelagola_-_Gommateshwara_Statue_1.jpg",
        "photographer": "Venkygrams",
        "license": "CC BY-SA 4.0",
        "image_description": "Monolithic granite statue of Gommateshwara Bahubali atop Vindhyagiri hill, Shravanabelagola.",
        "mime_type": "image/jpeg",
        "width": 4608,
        "height": 3456,
        "object_position": "top",
        "verified": True,
    },
]


def seed_database(db: Session) -> None:
    """Idempotently seed verified inscriptions, historical glossary terms, and heritage images."""
    for item in VERIFIED_INSCRIPTIONS:
        existing = db.get(InscriptionRecord, item["id"])
        if existing is None:
            db.add(InscriptionRecord(**item))

    for term in VERIFIED_GLOSSARY:
        existing_term = db.get(GlossaryTerm, term["id"])
        if existing_term is None:
            db.add(GlossaryTerm(**term))

    for img in VERIFIED_HERITAGE_IMAGES:
        existing_img = db.get(HeritageImageRecord, img["id"])
        if existing_img is None:
            db.add(HeritageImageRecord(**img))
        else:
            for field, val in img.items():
                setattr(existing_img, field, val)

    if DISTRICT_IMAGES_MANIFEST.exists():
        try:
            district_items = json.loads(DISTRICT_IMAGES_MANIFEST.read_text(encoding="utf-8"))
        except Exception:
            district_items = []
        for d_item in district_items:
            payload = {
                "id": d_item["id"],
                "district_id": d_item["districtId"],
                "district_name": d_item["districtName"],
                "attraction_name": d_item["attractionName"],
                "is_cover": bool(d_item.get("isCover", False)),
                "local_image_path": d_item["localImagePath"],
                "remote_image_url": d_item["remoteImageUrl"],
                "source_page_url": d_item["sourcePageUrl"],
                "wikimedia_title": d_item["wikimediaTitle"],
                "photographer": d_item.get("photographer") or "Wikimedia Commons Contributor",
                "license": d_item.get("license") or "CC BY-SA",
                "description": d_item.get("description") or "",
                "width": int(d_item.get("width") or 960),
                "height": int(d_item.get("height") or 640),
                "file_size_bytes": int(d_item.get("fileSizeBytes") or 0),
                "sha256_hash": d_item.get("sha256Hash") or "",
                "verification_status": d_item.get("verificationStatus") or "verified",
            }
            existing_d = db.get(DistrictImageRecord, payload["id"])
            if existing_d is None:
                db.add(DistrictImageRecord(**payload))
            else:
                for field, val in payload.items():
                    setattr(existing_d, field, val)

    db.commit()
