from unittest.mock import patch
from tests.conftest import make_test_image_bytes


def test_health_endpoint_hides_secrets(client):
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database_connected"] is True
    assert body["custom_ocr_model_configured"] is False
    assert body["gemini_configured"] is False
    assert "gemini_api_key" not in body


def test_upload_preprocess_and_delete_flow(client):
    img_bytes = make_test_image_bytes("PNG", size=(400, 220))
    upload_res = client.post(
        "/api/v1/upload",
        files={"file": ("halmidi_sample.png", img_bytes, "image/png")},
    )
    assert upload_res.status_code == 201
    uploaded = upload_res.json()
    assert uploaded["width"] == 400
    assert uploaded["height"] == 220
    assert uploaded["is_duplicate"] is False
    assert "storage" not in str(uploaded)
    image_id = uploaded["image_id"]

    # Duplicate upload detection
    dup_res = client.post(
        "/api/v1/upload",
        files={"file": ("halmidi_copy.png", img_bytes, "image/png")},
    )
    assert dup_res.status_code == 201
    assert dup_res.json()["is_duplicate"] is True
    assert dup_res.json()["image_id"] == image_id

    # OpenCV preprocessing pipeline
    prep_res = client.post(
        f"/api/v1/images/{image_id}/preprocess",
        json={
            "resize_max_dim": 300,
            "apply_denoise": True,
            "apply_clahe": True,
            "apply_threshold": True,
            "apply_sharpen": True,
            "apply_deskew": True,
            "rotation_degrees": 90,
        },
    )
    assert prep_res.status_code == 200
    prep_data = prep_res.json()
    for expected_variant in [
        "rotated",
        "resized",
        "grayscale",
        "denoised",
        "deskewed",
        "contrast_enhanced",
        "sharpened",
        "thresholded",
    ]:
        assert expected_variant in prep_data["variants_generated"]

    # Retrieve processed variant safely
    variant_res = client.get(f"/api/v1/images/{image_id}/variants/contrast_enhanced")
    assert variant_res.status_code == 200
    assert variant_res.headers["content-type"] == "image/png"

    # Reject invalid variant / path traversal attempt
    bad_variant = client.get(f"/api/v1/images/{image_id}/variants/..passwd")
    assert bad_variant.status_code == 400

    # Delete image cleanly
    del_res = client.delete(f"/api/v1/images/{image_id}")
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True

    after_del = client.get(f"/api/v1/images/{image_id}/variants/original")
    assert after_del.status_code == 404


def test_upload_validation_rejects_bad_types_corrupt_and_oversized(client):
    # Unsupported MIME/extension
    bad_ext = client.post(
        "/api/v1/upload",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert bad_ext.status_code == 415

    # Corrupt image masquerading as PNG
    corrupt = client.post(
        "/api/v1/upload",
        files={"file": ("fake.png", b"not-a-real-png-binary", "image/png")},
    )
    assert corrupt.status_code == 400

    # Oversized file (> 1 MB configured in isolated_env)
    big_bytes = b"x" * (1024 * 1024 + 128)
    oversized = client.post(
        "/api/v1/upload",
        files={"file": ("huge.jpg", big_bytes, "image/jpeg")},
    )
    assert oversized.status_code == 413


def test_recognition_returns_model_not_configured_without_fabrication(client):
    img_bytes = make_test_image_bytes("JPEG")
    image_id = client.post(
        "/api/v1/upload",
        files={"file": ("stone.jpg", img_bytes, "image/jpeg")},
    ).json()["image_id"]

    rec_res = client.post(
        f"/api/v1/recognition/{image_id}",
        json={"period_hint": "Kadamba / Purvada Halegannada (4th–6th c.)", "run_preprocessing": True},
    )
    assert rec_res.status_code == 200
    rec = rec_res.json()
    assert rec["status"] == "model_not_configured"
    assert rec["extracted_text"] == ""
    assert rec["confidence_info"] is None
    assert rec["is_inscription_detected"] is False
    assert "contrast_enhanced" in rec["variant_urls"]

    # Polling job endpoint works
    job_id = rec["job_id"]
    poll_res = client.get(f"/api/v1/recognition/{job_id}")
    assert poll_res.status_code == 200
    assert poll_res.json()["job_id"] == job_id


def test_async_recognition_mode_and_manual_correction_with_mocked_gemini(client):
    img_bytes = make_test_image_bytes("PNG")
    image_id = client.post(
        "/api/v1/upload",
        files={"file": ("inscription.png", img_bytes, "image/png")},
    ).json()["image_id"]

    async_res = client.post(
        f"/api/v1/recognition/{image_id}",
        json={"async_mode": True, "run_preprocessing": True},
    )
    assert async_res.status_code in (200, 202)
    job_id = async_res.json()["job_id"]

    mocked_payload = {
        "_model_name": "gemini-test-model",
        "modern_kannada": "ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು.",
        "literal_translation": "ಪಲ್ಮಡಿಯನ್ನೂ ಮೂಳಿವಳ್ಳಿಯನ್ನೂ ಕೊಟ್ಟರು.",
        "interpretive_explanation": "ಇದು ಹಳೆಗನ್ನಡದ ದಾನ ಶಾಸನದ ವಾಕ್ಯವಾಗಿದೆ.",
        "english_translation": "Granted the villages Palmadi and Mulivalli.",
        "word_by_word": [
            {
                "ancient": "ಕೊಟ್ಟಾರ್",
                "modern_kannada": "ಕೊಟ್ಟರು",
                "meaning_kannada": "ನೀಡಿದರು",
                "meaning_english": "Gave / granted",
                "uncertain": False,
            }
        ],
        "sentence_explanations": [
            {
                "ancient_line": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                "modern_kannada": "ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿಯನ್ನು ಕೊಟ್ಟರು.",
                "explanation_kannada": "ಗೌರವ ಬಹುವಚನದಲ್ಲಿ ದಾನ ನೀಡಿದ ಕ್ರಿಯೆ.",
                "explanation_english": "Honorific plural past tense grant statement.",
            }
        ],
        "historical_vocabulary": [
            {
                "term": "ಪಲ್ಮಡಿ",
                "modern_equivalent": "ಹಲ್ಮಿಡಿ",
                "linguistic_note": "Initial p -> h sound shift",
            }
        ],
        "uncertainty_notes": [],
    }

    with patch(
        "app.providers.gemini_provider.GeminiClientProvider.translate_ancient_kannada",
        return_value=mocked_payload,
    ):
        corr_res = client.post(
            f"/api/v1/recognition/{job_id}/correct",
            json={
                "corrected_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                "retranslate": True,
                "target_language": "both",
                "translation_mode": "balanced",
            },
        )

    assert corr_res.status_code == 200
    data = corr_res.json()
    assert data["job"]["corrected_text"] == "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"
    assert data["translation"]["modern_kannada"] == "ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು."
    assert data["translation"]["is_experimental_ai"] is True


def test_translation_requires_gemini_config_and_works_when_mocked(client):
    # Unconfigured Gemini returns clean 503 error
    res_unconf = client.post(
        "/api/v1/translation",
        json={"ancient_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"},
    )
    assert res_unconf.status_code == 503

    mocked_payload = {
        "_model_name": "gemini-test-model",
        "modern_kannada": "ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನಂತೆ [ಅಸ್ಪಷ್ಟ] ನಡೆದುಕೊಳ್ಳುವವನು.",
        "literal_translation": "ಸಾಧುಗೆ ಸಾಧು [ಅಸ್ಪಷ್ಟ].",
        "interpretive_explanation": "ಅಸ್ಪಷ್ಟ ಭಾಗವನ್ನು ಕಲ್ಪಿಸದೆ ಹಾಗೆಯೇ ಉಳಿಸಲಾಗಿದೆ.",
        "english_translation": "Kind to the virtuous [unclear].",
        "word_by_word": [],
        "sentence_explanations": [],
        "historical_vocabulary": [],
        "uncertainty_notes": ["Preserved [ಅಸ್ಪಷ್ಟ] uncertainty marker."],
    }

    with patch(
        "app.providers.gemini_provider.GeminiClientProvider.translate_ancient_kannada",
        return_value=mocked_payload,
    ):
        res_ok = client.post(
            "/api/v1/translation",
            json={
                "ancient_text": "ಸಾಧುಗೆ ಸಾಧು [ಅಸ್ಪಷ್ಟ]",
                "translation_mode": "literal",
                "target_language": "kn",
            },
        )
    assert res_ok.status_code == 200
    body = res_ok.json()
    assert "[ಅಸ್ಪಷ್ಟ]" in body["modern_kannada"]
    assert body["provider_name"] == "gemini:gemini-test-model"


def test_inscriptions_and_glossary_search_filter_pagination(client):
    all_ins = client.get("/api/v1/inscriptions").json()
    assert all_ins["total"] >= 4
    ids = {item["id"] for item in all_ins["items"]}
    assert "halmidi-shasana" in ids

    halmidi = client.get("/api/v1/inscriptions/halmidi-shasana")
    assert halmidi.status_code == 200
    assert halmidi.json()["title_kn"] == "ಹಲ್ಮಿಡಿ ಶಾಸನ"

    search_kn = client.get("/api/v1/inscriptions/search", params={"q": "ಹಲ್ಮಿಡಿ"}).json()
    assert search_kn["total"] >= 1
    assert search_kn["items"][0]["id"] == "halmidi-shasana"

    filtered = client.get("/api/v1/inscriptions", params={"district": "Bagalkot"}).json()
    assert all(item["district"] == "Bagalkot" for item in filtered["items"])

    glossary = client.get("/api/v1/glossary/search", params={"q": "ಪಲ್ಮಡಿ"}).json()
    assert glossary["total"] >= 1
    assert glossary["items"][0]["modern_kannada"] == "ಹಲ್ಮಿಡಿ"


def test_history_crud_and_utf8_exports(client):
    create_res = client.post(
        "/api/v1/history",
        json={
            "title": "ಹಲ್ಮಿಡಿ ಅಧ್ಯಯನ ದಾಖಲೆ",
            "is_favourite": False,
            "notes": "Test note in Kannada: ಪಲ್ಮಡಿ",
        },
    )
    assert create_res.status_code == 201
    doc_id = create_res.json()["id"]

    fav_res = client.patch(f"/api/v1/history/{doc_id}/favourite")
    assert fav_res.status_code == 200
    assert fav_res.json()["is_favourite"] is True

    list_fav = client.get("/api/v1/history", params={"favourites_only": True}).json()
    assert list_fav["total"] == 1

    # Exports preserve Kannada Unicode cleanly
    export_payload = {
        "title": "halmidi-report",
        "original_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
        "modern_kannada": "ಹಲ್ಮಿಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು.",
        "explanation_kannada": "ಕದಂಬ ಕಾಲದ ದಾನ ಶಾಸನ.",
        "english_summary": "Granted Palmadi and Mulivalli.",
    }
    txt_res = client.post("/api/v1/exports/report", json=export_payload)
    assert txt_res.status_code == 200
    txt_body = txt_res.content.decode("utf-8")
    assert "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್" in txt_body
    assert "ಹಲ್ಮಿಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು." in txt_body

    json_res = client.post("/api/v1/exports/json", json=export_payload)
    assert json_res.status_code == 200
    assert "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್" in json_res.content.decode("utf-8")

    # Delete & clear history
    assert client.delete(f"/api/v1/history/{doc_id}").status_code == 200
    assert client.delete("/api/v1/history").status_code == 200


def test_gemini_vision_missing_key_returns_clear_error_and_preserves_variants(client):
    img_bytes = make_test_image_bytes("JPEG")
    image_id = client.post(
        "/api/v1/upload",
        files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
    ).json()["image_id"]

    rec_res = client.post(
        f"/api/v1/recognition/{image_id}",
        json={
            "ocr_provider": "gemini_experimental",
            "period_hint": "Kadamba / Purvada Halegannada (4th–6th c.)",
            "run_preprocessing": True,
        },
    )
    assert rec_res.status_code == 200
    body = rec_res.json()
    assert body["status"] == "failed"
    assert body["provider_name"] == "gemini_experimental_vision"
    assert body["is_experimental"] is True
    assert body["extracted_text"] == ""
    assert body["confidence_info"] is None
    assert "GEMINI_API_KEY" in (body["error_message"] or "")
    assert "contrast_enhanced" in body["variant_urls"]
    assert body["processing_metadata"]["ocr_input_variant"] == "original"


def test_gemini_vision_upload_recognize_correct_translate_flow(isolated_env, monkeypatch):
    import json
    from fastapi.testclient import TestClient

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-key-not-real")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    vision_json = json.dumps(
        {
            "is_inscription_detected": True,
            "extracted_text": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]\nಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್ [ಭಗ್ನ]",
            "recognized_lines": [
                "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]",
                "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್ [ಭಗ್ನ]",
            ],
            "script_period_estimate": "Kadamba / Purvada Halegannada (c. 5th c.)",
            "epigraphic_notes": "Sandstone carving with weathered lower right edge.",
            "uncertain_segments": [
                {"text": "[ಅಸ್ಪಷ್ಟ]", "reason": "Eroded stone surface", "line": 1}
            ],
            "damaged_portions": ["Lower-right margin weathered"],
        }
    )

    translation_payload = {
        "_model_name": "gemini-4-hydrogen",
        "modern_kannada": "ಶ್ರೀಗೆ ಜಯವಾಗಲಿ [ಅಸ್ಪಷ್ಟ]. ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿಯನ್ನು ಕೊಟ್ಟರು [ಭಗ್ನ].",
        "literal_translation": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]. ಪಲ್ಮಡಿಯನ್ನೂ ಮೂಳಿವಳ್ಳಿಯನ್ನೂ ಕೊಟ್ಟರು [ಭಗ್ನ].",
        "interpretive_explanation": "ಇದು ಪ್ರಾಚೀನ ಕನ್ನಡದ ದಾನ ಶಾಸನದ ಭಾಗವಾಗಿದೆ.",
        "english_translation": "Victory to Sri [unclear]. Granted Palmadi and Mulivalli [damaged].",
        "word_by_word": [],
        "sentence_explanations": [],
        "historical_vocabulary": [],
        "uncertainty_notes": ["Preserved [ಅಸ್ಪಷ್ಟ] and [ಭಗ್ನ] markers without guessing."],
    }

    with TestClient(test_app) as c:
        health = c.get("/api/v1/health").json()
        assert health["ocr_provider"] == "gemini_experimental"
        assert health["gemini_configured"] is True
        assert health["gemini_model"] == "gemini-4-hydrogen"
        assert "gemini_experimental" in health["available_ocr_providers"]
        assert "custom" in health["available_ocr_providers"]

        img_bytes = make_test_image_bytes("JPEG", size=(480, 320))
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi_shasana.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        # 1. Experimental Gemini Vision Recognition (sends actual uploaded image)
        with patch(
            "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model",
            return_value=vision_json,
        ) as mock_vision:
            rec_res = c.post(
                f"/api/v1/recognition/{image_id}",
                json={"period_hint": "Kadamba / Purvada Halegannada (4th–6th c.)"},
            )
            assert mock_vision.called
            call_kwargs = mock_vision.call_args.kwargs
            assert call_kwargs["image_bytes"] == img_bytes
            assert call_kwargs["mime_type"] == "image/jpeg"
            assert call_kwargs["model_name"] == "gemini-4-hydrogen"

        assert rec_res.status_code == 200
        rec = rec_res.json()
        assert rec["status"] == "completed"
        assert rec["provider_name"] == "gemini_experimental_vision"
        assert rec["model_name"] == "gemini-4-hydrogen"
        assert rec["is_experimental"] is True
        assert rec["confidence_info"]["numeric_confidence_available"] is False
        assert "score" not in str(rec["confidence_info"]).lower() or "no numeric" in rec["confidence_info"]["assessment"].lower()
        assert "[ಅಸ್ಪಷ್ಟ]" in rec["extracted_text"]
        assert "[ಭಗ್ನ]" in rec["extracted_text"]
        assert rec["processing_metadata"]["ocr_input_variant"] == "original"

        # 2. Manual correction saved without translation first
        job_id = rec["job_id"]
        save_only = c.post(
            f"/api/v1/recognition/{job_id}/correct",
            json={
                "corrected_text": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]\nಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                "retranslate": False,
            },
        )
        assert save_only.status_code == 200
        assert save_only.json()["translation"] is None
        assert save_only.json()["job"]["corrected_text"].endswith("ಕೊಟ್ಟಾರ್")

        # 3. Separate Translate to Modern Kannada action
        with patch(
            "app.providers.gemini_provider.GeminiClientProvider.translate_ancient_kannada",
            return_value=translation_payload,
        ):
            tr_res = c.post(
                f"/api/v1/recognition/{job_id}/correct",
                json={
                    "corrected_text": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]\nಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                    "retranslate": True,
                    "target_language": "both",
                    "translation_mode": "balanced",
                },
            )
        assert tr_res.status_code == 200
        assert tr_res.json()["translation"]["modern_kannada"].startswith("ಶ್ರೀಗೆ ಜಯವಾಗಲಿ")

        # 4. Custom OCR provider still preserved when explicitly requested
        custom_res = c.post(
            f"/api/v1/recognition/{image_id}",
            json={"ocr_provider": "custom"},
        )
        assert custom_res.status_code == 200
        assert custom_res.json()["status"] == "model_not_configured"
        assert custom_res.json()["provider_name"] == "custom_ancient_kannada_ocr"


def _make_mock_model(name: str, actions=None, description: str = "Multimodal Gemini model"):
    from types import SimpleNamespace

    return SimpleNamespace(
        name=f"models/{name}",
        supported_actions=actions if actions is not None else ["generateContent"],
        description=description,
    )


def test_gemini_vision_primary_success_does_not_fallback(isolated_env, monkeypatch):
    import json
    from fastapi.testclient import TestClient

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-primary-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")
    monkeypatch.setenv("GEMINI_FALLBACK_MODEL", "gemini-3.8-flash")
    monkeypatch.setenv("GEMINI_SECONDARY_FALLBACK_MODEL", "gemini-3.5-flash-lite")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    vision_json = json.dumps(
        {
            "is_inscription_detected": True,
            "extracted_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
            "recognized_lines": ["ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"],
            "script_period_estimate": "Kadamba / Purvada Halegannada",
            "epigraphic_notes": "Clear primary model reading.",
            "uncertain_segments": [],
            "damaged_portions": [],
        }
    )

    with TestClient(test_app) as c:
        img_bytes = make_test_image_bytes("JPEG")
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with (
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model",
                return_value=vision_json,
            ) as mock_call,
            patch("app.providers.gemini_vision_ocr.time.sleep") as mock_sleep,
        ):
            res = c.post(f"/api/v1/recognition/{image_id}", json={})

        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "completed"
        assert body["model_name"] == "gemini-4-hydrogen"
        assert body["processing_metadata"]["gemini_model_used"] == "gemini-4-hydrogen"
        assert body["processing_metadata"]["fallback_used"] is False
        assert mock_call.call_count == 1
        assert mock_sleep.call_count == 0


def test_gemini_vision_fallback_success_on_503_and_skips_unconfirmed_models(isolated_env, monkeypatch):
    import json
    from fastapi.testclient import TestClient
    from google.genai import errors

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-fallback-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")
    monkeypatch.setenv("GEMINI_FALLBACK_MODEL", "gemini-3.8-flash")
    monkeypatch.setenv("GEMINI_SECONDARY_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setenv("GEMINI_MAX_RETRIES", "2")
    monkeypatch.setenv("GEMINI_RETRY_BASE_DELAY_SECONDS", "0.01")
    monkeypatch.setenv("GEMINI_RETRY_MAX_DELAY_SECONDS", "0.02")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    vision_json = json.dumps(
        {
            "is_inscription_detected": True,
            "extracted_text": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]",
            "recognized_lines": ["ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]"],
            "script_period_estimate": "Kadamba",
            "epigraphic_notes": "Fallback model succeeded.",
            "uncertain_segments": [{"text": "[ಅಸ್ಪಷ್ಟ]", "reason": "Weathered", "line": 1}],
            "damaged_portions": [],
        }
    )

    called_models = []

    def fake_call(self, *, image_bytes, mime_type, prompt, model_name):
        called_models.append(model_name)
        if model_name == "gemini-4-hydrogen":
            raise errors.ServerError(
                503,
                {"error": {"code": 503, "message": "Primary model overloaded", "status": "UNAVAILABLE"}},
            )
        if model_name == "gemini-3.5-flash-lite":
            return vision_json
        raise AssertionError(f"Unexpected unconfirmed model invoked: {model_name}")

    # Confirm ONLY gemini-3.5-flash-lite supports image input (gemini-3.8-flash absent -> must be skipped!)
    listed_models = [
        _make_mock_model("gemini-4-hydrogen"),
        _make_mock_model("gemini-3.5-flash-lite"),
        _make_mock_model("gemini-embedding-2", actions=["embedContent"]),
    ]

    with TestClient(test_app) as c:
        img_bytes = make_test_image_bytes("JPEG")
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with (
            patch("app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model", new=fake_call),
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._list_models",
                return_value=listed_models,
            ),
            patch("app.providers.gemini_vision_ocr.time.sleep") as mock_sleep,
        ):
            res = c.post(f"/api/v1/recognition/{image_id}", json={})

    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "completed"
    assert body["model_name"] == "gemini-3.5-flash-lite"
    assert body["processing_metadata"]["gemini_model_used"] == "gemini-3.5-flash-lite"
    assert body["processing_metadata"]["fallback_used"] is True
    assert "gemini-3.8-flash" not in called_models
    assert called_models == ["gemini-4-hydrogen", "gemini-4-hydrogen", "gemini-3.5-flash-lite"]
    assert mock_sleep.call_count == 1  # bounded backoff on primary (max_retries=2 -> 1 sleep)


def test_gemini_vision_all_models_unavailable_returns_actual_error(isolated_env, monkeypatch):
    from fastapi.testclient import TestClient
    from google.genai import errors

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-unavail-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")
    monkeypatch.setenv("GEMINI_FALLBACK_MODEL", "gemini-3.8-flash")
    monkeypatch.setenv("GEMINI_SECONDARY_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setenv("GEMINI_MAX_RETRIES", "2")
    monkeypatch.setenv("GEMINI_RETRY_BASE_DELAY_SECONDS", "0.01")
    monkeypatch.setenv("GEMINI_RETRY_MAX_DELAY_SECONDS", "0.02")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    called_models = []

    def always_unavailable(self, *, image_bytes, mime_type, prompt, model_name):
        called_models.append(model_name)
        if model_name == "gemini-3.5-flash-lite":
            raise errors.ClientError(
                429,
                {"error": {"code": 429, "message": "Quota exceeded on secondary fallback", "status": "RESOURCE_EXHAUSTED"}},
            )
        raise errors.ServerError(
            503,
            {"error": {"code": 503, "message": f"{model_name} experiencing high demand", "status": "UNAVAILABLE"}},
        )

    listed_models = [
        _make_mock_model("gemini-4-hydrogen"),
        _make_mock_model("gemini-3.8-flash"),
        _make_mock_model("gemini-3.5-flash-lite"),
    ]

    with TestClient(test_app) as c:
        img_bytes = make_test_image_bytes("JPEG")
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with (
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model",
                new=always_unavailable,
            ),
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._list_models",
                return_value=listed_models,
            ),
            patch("app.providers.gemini_vision_ocr.time.sleep") as mock_sleep,
        ):
            res = c.post(f"/api/v1/recognition/{image_id}", json={})

    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "failed"
    assert body["extracted_text"] == ""
    assert body["confidence_info"] is None
    assert "429" in (body["error_message"] or "")
    assert "Quota exceeded on secondary fallback" in (body["error_message"] or "")
    assert "test-unavail-key" not in (body["error_message"] or "")
    assert called_models == [
        "gemini-4-hydrogen",
        "gemini-4-hydrogen",
        "gemini-3.8-flash",
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash-lite",
    ]
    assert mock_sleep.call_count == 3


def test_gemini_vision_invalid_api_key_does_not_retry_or_fallback(isolated_env, monkeypatch):
    from fastapi.testclient import TestClient
    from google.genai import errors

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "AIzaInvalidKeySecretValue")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")
    monkeypatch.setenv("GEMINI_FALLBACK_MODEL", "gemini-3.8-flash")
    monkeypatch.setenv("GEMINI_SECONDARY_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setenv("GEMINI_MAX_RETRIES", "3")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    called_models = []

    def invalid_key_call(self, *, image_bytes, mime_type, prompt, model_name):
        called_models.append(model_name)
        raise errors.ClientError(
            400,
            {"error": {"code": 400, "message": "API key not valid. Please pass a valid API key.", "status": "INVALID_ARGUMENT"}},
        )

    with TestClient(test_app) as c:
        img_bytes = make_test_image_bytes("JPEG")
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with (
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model",
                new=invalid_key_call,
            ),
            patch("app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._list_models") as mock_list,
            patch("app.providers.gemini_vision_ocr.time.sleep") as mock_sleep,
        ):
            res = c.post(f"/api/v1/recognition/{image_id}", json={})

    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "failed"
    assert body["extracted_text"] == ""
    assert body["confidence_info"] is None
    assert "400" in (body["error_message"] or "")
    assert "API key not valid" in (body["error_message"] or "")
    assert "AIzaInvalidKeySecretValue" not in (body["error_message"] or "")
    assert called_models == ["gemini-4-hydrogen"]  # No retries, no fallback
    assert mock_list.call_count == 0
    assert mock_sleep.call_count == 0


def test_gemini_vision_cooldown_prefers_healthy_fallback_on_subsequent_calls(isolated_env, monkeypatch):
    import json
    from fastapi.testclient import TestClient
    from google.genai import errors

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-cooldown-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")
    monkeypatch.setenv("GEMINI_FALLBACK_MODEL", "gemini-3.8-flash")
    monkeypatch.setenv("GEMINI_SECONDARY_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    monkeypatch.setenv("GEMINI_MAX_RETRIES", "2")
    monkeypatch.setenv("GEMINI_RETRY_BASE_DELAY_SECONDS", "0.01")
    monkeypatch.setenv("GEMINI_RETRY_MAX_DELAY_SECONDS", "0.02")
    monkeypatch.setenv("GEMINI_MODEL_COOLDOWN_SECONDS", "60")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    vision_json = json.dumps(
        {
            "is_inscription_detected": True,
            "extracted_text": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]",
            "recognized_lines": ["ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]"],
            "script_period_estimate": "Kadamba",
            "epigraphic_notes": "Healthy fallback succeeded.",
            "uncertain_segments": [],
            "damaged_portions": [],
        }
    )

    called_models = []

    def fake_call(self, *, image_bytes, mime_type, prompt, model_name):
        called_models.append(model_name)
        if model_name in ("gemini-4-hydrogen", "gemini-3.8-flash"):
            raise errors.ServerError(
                503,
                {"error": {"code": 503, "message": "Overloaded", "status": "UNAVAILABLE"}},
            )
        return vision_json

    listed_models = [
        _make_mock_model("gemini-4-hydrogen"),
        _make_mock_model("gemini-3.8-flash"),
        _make_mock_model("gemini-3.5-flash-lite"),
    ]

    with TestClient(test_app) as c:
        img_bytes = make_test_image_bytes("JPEG")
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with (
            patch("app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model", new=fake_call),
            patch(
                "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._list_models",
                return_value=listed_models,
            ),
            patch("app.providers.gemini_vision_ocr.time.sleep"),
        ):
            first = c.post(f"/api/v1/recognition/{image_id}", json={})
            assert first.status_code == 200
            assert first.json()["model_name"] == "gemini-3.5-flash-lite"

            called_models.clear()
            second = c.post(f"/api/v1/recognition/{image_id}", json={})
            assert second.status_code == 200
            assert second.json()["model_name"] == "gemini-3.5-flash-lite"
            # Second call goes directly to the healthy confirmed fallback without hitting 503s again
            assert called_models == ["gemini-3.5-flash-lite"]


def test_stone_preprocessing_variants_and_screenshot_warning(client):
    from PIL import Image, ImageDraw
    import io

    # 1. Create a flat, uniform screenshot-like PNG (high flat-tone ratio + horizontal UI bar)
    img = Image.new("RGB", (600, 360), color=(245, 245, 245))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, 600, 40], fill=(30, 30, 30))
    draw.rectangle([40, 80, 560, 120], fill=(220, 220, 220))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    screenshot_bytes = buf.getvalue()

    upload_res = client.post(
        "/api/v1/upload",
        files={"file": ("Screenshot_2026-12-02_halmidi.png", screenshot_bytes, "image/png")},
    )
    assert upload_res.status_code == 201
    image_id = upload_res.json()["image_id"]

    # Preprocessing generates new stone_enhanced and line_segments layers
    prep_res = client.post(
        f"/api/v1/images/{image_id}/preprocess",
        json={"apply_denoise": True, "apply_clahe": True, "apply_threshold": True, "apply_sharpen": True},
    )
    assert prep_res.status_code == 200
    variants = prep_res.json()["variants_generated"]
    assert "stone_enhanced" in variants
    assert "line_segments" in variants

    assert client.get(f"/api/v1/images/{image_id}/variants/stone_enhanced").status_code == 200
    assert client.get(f"/api/v1/images/{image_id}/variants/line_segments").status_code == 200

    # Running custom OCR still detects screenshot heuristic and adds warning without fabricating OCR
    rec_res = client.post(
        f"/api/v1/recognition/{image_id}",
        json={"ocr_provider": "custom", "run_preprocessing": True},
    )
    assert rec_res.status_code == 200
    body = rec_res.json()
    assert body["image_source_type"] == "screenshot"
    assert len(body["image_source_warnings"]) >= 1
    assert any("screenshot" in w.lower() for w in body["image_source_warnings"])


def test_line_by_line_ocr_and_halmidi_reference_compare_keeps_three_separate_records(
    isolated_env, monkeypatch
):
    import json
    from fastapi.testclient import TestClient

    monkeypatch.setenv("OCR_PROVIDER", "gemini_experimental")
    monkeypatch.setenv("GEMINI_API_KEY", "test-compare-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    # Simulate realistic imperfect experimental Halmidi OCR with archaic spelling + markers
    vision_json = json.dumps(
        {
            "image_source_type": "stone_inscription",
            "image_source_reason": "Carved weathered sandstone tablet photograph.",
            "is_inscription_detected": True,
            "line_by_line": [
                {
                    "line_number": 1,
                    "text": "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಂಗ [ಅಸ್ಪಷ್ಟ]",
                    "uncertain_characters": ["[ಅಸ್ಪಷ್ಟ]"],
                    "damaged": False,
                    "notes": "Opening invocation line",
                },
                {
                    "line_number": 12,
                    "text": "ವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ [ಭಗ್ನ]",
                    "uncertain_characters": ["[ಭಗ್ನ]"],
                    "damaged": True,
                    "notes": "Lower grant line keeps archaic ಪಲ್ಮಡಿಉಂ",
                },
            ],
            "extracted_text": "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಂಗ [ಅಸ್ಪಷ್ಟ]\nವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ [ಭಗ್ನ]",
            "recognized_lines": [
                "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಂಗ [ಅಸ್ಪಷ್ಟ]",
                "ವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ [ಭಗ್ನ]",
            ],
            "script_period_estimate": "Kadamba / Purvada Halegannada (c. 450 CE)",
            "epigraphic_notes": "Preserved historical p-form ಪಲ್ಮಡಿಉಂ without modernization.",
            "uncertain_segments": [
                {"text": "[ಅಸ್ಪಷ್ಟ]", "reason": "Faint vowel sign", "line": 1}
            ],
            "damaged_portions": ["Right edge of line 12 chipped"],
        }
    )

    with TestClient(test_app) as c:
        # Scholarly references endpoint returns Halmidi Shasana
        refs = c.get("/api/v1/recognition/references")
        assert refs.status_code == 200
        ref_ids = [r["reference_id"] for r in refs.json()["items"]]
        assert "halmidi-shasana" in ref_ids

        img_bytes = make_test_image_bytes("JPEG", size=(500, 350))
        image_id = c.post(
            "/api/v1/upload",
            files={"file": ("halmidi_stone.jpg", img_bytes, "image/jpeg")},
        ).json()["image_id"]

        with patch(
            "app.providers.gemini_vision_ocr.GeminiVisionOcrProvider._call_vision_model",
            return_value=vision_json,
        ):
            rec_res = c.post(f"/api/v1/recognition/{image_id}", json={})
        assert rec_res.status_code == 200
        rec = rec_res.json()
        job_id = rec["job_id"]
        assert rec["image_source_type"] == "stone_inscription"
        assert len(rec["line_entries"]) == 2
        assert rec["line_entries"][1]["damaged"] is True
        assert "ಪಲ್ಮಡಿಉಂ" in rec["original_ocr_text"]

        # Save a manual correction — must NOT overwrite original_ocr_text
        corr_res = c.post(
            f"/api/v1/recognition/{job_id}/correct",
            json={
                "corrected_text": "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ\nವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
                "retranslate": False,
            },
        )
        assert corr_res.status_code == 200
        corr_job = corr_res.json()["job"]
        assert corr_job["original_ocr_text"] == "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಂಗ [ಅಸ್ಪಷ್ಟ]\nವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ [ಭಗ್ನ]"
        assert corr_job["corrected_text"] == "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ\nವಿಜ ಅರಸಂಗೆ ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"

        # Compare against Halmidi reference — must return word & char diffs and keep all 3 records separate
        cmp_res = c.post(
            f"/api/v1/recognition/{job_id}/compare",
            json={"reference_id": "halmidi-shasana", "compare_target": "original_ocr"},
        )
        assert cmp_res.status_code == 200
        cmp_data = cmp_res.json()
        assert cmp_data["original_ocr_text"] == corr_job["original_ocr_text"]
        assert cmp_data["corrected_text"] == corr_job["corrected_text"]
        assert cmp_data["scholarly_reference"]["reference_id"] == "halmidi-shasana"
        assert "word_diff" in cmp_data["comparison"]
        assert "char_diff" in cmp_data["comparison"]
        assert len(cmp_data["comparison"]["word_diff"]["segments"]) > 0
        assert len(cmp_data["comparison"]["char_diff"]["segments"]) > 0
        assert "no numeric accuracy percentage is claimed" in cmp_data["comparison"]["disclaimer"].lower()


def test_history_json_and_zip_backup_exports_preserve_separate_records(client):
    import io
    import json
    import zipfile

    img_bytes = make_test_image_bytes("PNG", size=(320, 200))
    image_id = client.post(
        "/api/v1/upload",
        files={"file": ("halmidi_backup.png", img_bytes, "image/png")},
    ).json()["image_id"]

    rec_job = client.post(
        f"/api/v1/recognition/{image_id}",
        json={"ocr_provider": "custom"},
    ).json()
    job_id = rec_job["job_id"]

    client.post(
        f"/api/v1/recognition/{job_id}/correct",
        json={"corrected_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್", "retranslate": False},
    )
    client.post(
        f"/api/v1/recognition/{job_id}/compare",
        json={"reference_id": "halmidi-shasana", "compare_target": "corrected"},
    )

    client.post(
        "/api/v1/history",
        json={
            "title": "Halmidi Backup Record",
            "image_id": image_id,
            "recognition_job_id": job_id,
            "is_favourite": True,
        },
    )

    # 1. GET JSON backup
    json_get = client.get("/api/v1/history/export/json")
    assert json_get.status_code == 200
    assert "application/json" in json_get.headers["content-type"]
    payload = json.loads(json_get.content.decode("utf-8"))
    assert payload["record_count"] >= 1
    assert payload["records"][0]["recognition"]["corrected_text"] == "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"
    assert payload["records"][0]["recognition"]["scholarly_reference"]["reference_id"] == "halmidi-shasana"

    # 2. POST ZIP backup (with client-only record + path-traversal-like filename test)
    zip_post = client.post(
        "/api/v1/history/export/zip",
        json={
            "favourite_inscription_ids": ["halmidi-shasana"],
            "include_backend_records": True,
            "records": [
                {
                    "id": "local-1",
                    "fileName": "../../evil_path_name.jpg",
                    "originalOcrText": "ಜಯತಿ ಶ್ರೀ [ಅಸ್ಪಷ್ಟ]",
                    "editedText": "ಜಯತಿ ಶ್ರೀ",
                    "scholarlyReference": {
                        "referenceId": "halmidi-shasana",
                        "title": "Halmidi",
                        "sourceAttribution": "EC Vol IX",
                        "referenceText": "ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ",
                    },
                }
            ],
        },
    )
    assert zip_post.status_code == 200
    assert "application/zip" in zip_post.headers["content-type"]

    with zipfile.ZipFile(io.BytesIO(zip_post.content), "r") as zf:
        names = zf.namelist()
        assert "manifest.json" in names
        assert "records.json" in names
        assert all(".." not in n and not n.startswith("/") for n in names)
        assert any(n.endswith("01-original-ocr.txt") for n in names)
        assert any(n.endswith("02-corrected-transcription.txt") for n in names)
        assert any(n.endswith("03-scholarly-reference.txt") for n in names)
        assert any(n.endswith(".png") or n.endswith(".jpg") for n in names)


def test_translation_returns_distinct_modern_kannada_not_verbatim(isolated_env, monkeypatch):
    from fastapi.testclient import TestClient

    monkeypatch.setenv("GEMINI_API_KEY", "test-trans-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-4-hydrogen")

    from app.config import get_settings
    get_settings.cache_clear()
    import app.main as main_mod
    main_mod.settings = get_settings()
    test_app = main_mod.create_app()

    # Simulate Gemini returning verbatim source text (to test translation validation guard)
    verbatim_payload = {
        "_model_name": "gemini-4-hydrogen",
        "modern_kannada": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
        "literal_translation": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್",
        "interpretive_explanation": "Verbatim copy test.",
        "english_translation": "Granted.",
        "word_by_word": [],
        "sentence_explanations": [],
        "historical_vocabulary": [],
        "uncertainty_notes": [],
    }

    with TestClient(test_app) as c:
        with patch(
            "app.providers.gemini_provider.GeminiClientProvider.translate_ancient_kannada",
            return_value=verbatim_payload,
        ):
            res = c.post(
                "/api/v1/translation",
                json={"ancient_text": "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"},
            )
        assert res.status_code == 200
        body = res.json()
        # Validation guard should have detected verbatim copy and applied epigraphic contemporary conversion
        assert body["modern_kannada"] != "ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್"
        assert "ಕದಂಬರ ಕಾಲದ" in body["modern_kannada"]
        assert len(body["uncertainty_notes"]) > 0


def test_heritage_images_endpoint_returns_eight_unique_verified_records(client):
    from pathlib import Path

    res = client.get("/api/v1/heritage/images")
    assert res.status_code == 200
    payload = res.json()
    assert payload["count"] == 8

    expected_ids = {
        "hampi",
        "halebidu",
        "belur",
        "badami",
        "pattadakal",
        "talagunda",
        "mysore-palace",
        "shravanabelagola",
    }
    assert set(payload["byId"].keys()) == expected_ids

    local_paths = [item["localImagePath"] for item in payload["images"]]
    remote_urls = [item["remoteImageUrl"] for item in payload["images"]]
    assert len(set(local_paths)) == 8
    assert len(set(remote_urls)) == 8

    project_root = Path(__file__).resolve().parents[2]
    for item in payload["images"]:
        assert item["verified"] is True
        assert item["photographer"]
        assert item["license"]
        assert item["sourcePageUrl"].startswith("https://commons.wikimedia.org/wiki/File:")
        local_file = project_root / "public" / item["localImagePath"].lstrip("/")
        assert local_file.exists(), f"Missing local image: {local_file}"
        data = local_file.read_bytes()
        assert len(data) > 50_000
        assert data[:3] == b"\xff\xd8\xff"

        single = client.get(f"/api/v1/heritage/images/{item['id']}")
        assert single.status_code == 200
        assert single.json()["localImagePath"] == item["localImagePath"]


def test_district_images_endpoint_returns_all_31_districts_unique_verified_photos(client):
    import hashlib
    from pathlib import Path

    res = client.get("/api/v1/districts/images")
    assert res.status_code == 200
    payload = res.json()
    assert payload["districtCount"] == 31
    assert payload["count"] >= 31 * 5

    by_district = payload["byDistrictId"]
    assert len(by_district) == 31

    seen_paths: set[str] = set()
    seen_urls: set[str] = set()
    seen_titles: set[str] = set()
    seen_hashes: set[str] = set()
    project_root = Path(__file__).resolve().parents[2]

    for district_id, bundle in by_district.items():
        assert bundle["cover"] is not None, f"Missing cover for {district_id}"
        assert len(bundle["attractions"]) >= 4, f"Fewer than 4 attractions for {district_id}"
        assert bundle["totalPhotos"] == 1 + len(bundle["attractions"])

        for item in bundle["allPhotos"]:
            assert item["verificationStatus"] == "verified"
            assert item["photographer"]
            assert item["license"]
            assert item["sourcePageUrl"].startswith("https://commons.wikimedia.org/wiki/File:")
            assert item["width"] >= 640 and item["height"] >= 360

            assert item["localImagePath"] not in seen_paths, f"Duplicate local path {item['localImagePath']}"
            assert item["remoteImageUrl"] not in seen_urls, f"Duplicate remote url {item['remoteImageUrl']}"
            assert item["wikimediaTitle"] not in seen_titles, f"Duplicate title {item['wikimediaTitle']}"
            seen_paths.add(item["localImagePath"])
            seen_urls.add(item["remoteImageUrl"])
            seen_titles.add(item["wikimediaTitle"])

            local_file = project_root / "public" / item["localImagePath"].lstrip("/")
            assert local_file.exists(), f"Missing local district image: {local_file}"
            data = local_file.read_bytes()
            assert len(data) >= 15_000
            is_valid_header = (
                data[:3] == b"\xff\xd8\xff"
                or data[:8] == b"\x89PNG\r\n\x1a\n"
                or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
            )
            assert is_valid_header, f"Invalid image header for {local_file}"
            sha = hashlib.sha256(data).hexdigest()
            assert sha not in seen_hashes, f"Duplicate binary hash across district images: {local_file}"
            seen_hashes.add(sha)

        single = client.get(f"/api/v1/districts/{district_id}/images")
        assert single.status_code == 200
        assert single.json()["cover"]["id"] == bundle["cover"]["id"]

    missing = client.get("/api/v1/districts/nonexistent-district/images")
    assert missing.status_code == 404


