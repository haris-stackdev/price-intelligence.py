from app.services.matching_service import matching_service


def test_spec_conflict_rejection_storage():
    offer_128 = {"title": "Apple iPhone 15 128GB Black", "storage": "128GB"}
    offer_512 = {"title": "Apple iPhone 15 512GB Black", "storage": "512GB"}

    is_match, confidence, match_type, reason = matching_service.compare_products(offer_128, offer_512)
    assert is_match is False
    assert match_type == "REJECTED"
    assert "STORAGE_MISMATCH" in reason


def test_spec_conflict_rejection_gpu():
    offer_4060 = {"title": "NVIDIA GeForce RTX 4060 8GB"}
    offer_4060_ti = {"title": "NVIDIA GeForce RTX 4060 Ti 16GB"}

    is_match, confidence, match_type, reason = matching_service.compare_products(offer_4060, offer_4060_ti)
    assert is_match is False
    assert match_type == "REJECTED"
    assert "MODEL_VARIANT_MISMATCH" in reason


def test_strong_matching():
    offer_a = {"title": "Apple AirPods Pro 2nd Generation USB-C"}
    offer_b = {"title": "Apple AirPods Pro 2 Gen USB C"}

    is_match, confidence, match_type, reason = matching_service.compare_products(offer_a, offer_b)
    assert is_match is True
    assert confidence >= 0.85
    assert match_type in ["STRONG", "POSSIBLE"]


def test_identifier_matching():
    offer_a = {"title": "Random Title A", "sku": "SKU-999111"}
    offer_b = {"title": "Random Title B", "sku": "SKU-999111"}

    is_match, confidence, match_type, reason = matching_service.compare_products(offer_a, offer_b)
    assert is_match is True
    assert confidence == 1.0
    assert match_type == "EXACT_IDENTIFIER"
