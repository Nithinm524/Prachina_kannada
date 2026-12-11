from app.models.district_image import DistrictImageRecord
from app.models.heritage import HeritageImageRecord
from app.models.history import HistoryDocument
from app.models.inscription import GlossaryTerm, InscriptionRecord, UploadedImage
from app.models.recognition import RecognitionJob
from app.models.translation import TranslationRecord

__all__ = [
    "UploadedImage",
    "InscriptionRecord",
    "GlossaryTerm",
    "RecognitionJob",
    "TranslationRecord",
    "HistoryDocument",
    "HeritageImageRecord",
    "DistrictImageRecord",
]
