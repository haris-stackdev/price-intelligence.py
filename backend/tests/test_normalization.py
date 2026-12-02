from app.utils.normalization import normalize_title, extract_spec_tokens
from app.utils.currency import parse_price, calculate_landed_price


def test_normalize_title():
    t1 = "Apple iPhone 15 - 128 GB Blue"
    t2 = "Apple iPhone 15 128GB Blue Smartphone"
    assert normalize_title(t1) == "apple iphone 15 128gb blue"
    assert normalize_title(t2) == "apple iphone 15 128gb blue smartphone"


def test_extract_spec_tokens():
    specs_128 = extract_spec_tokens("Apple iPhone 15 128GB Blue")
    assert specs_128["storage"] == "128gb"
    assert specs_128["brand"] == "apple"

    specs_512 = extract_spec_tokens("Apple iPhone 15 512GB Blue")
    assert specs_512["storage"] == "512gb"

    specs_gpu = extract_spec_tokens("NVIDIA GeForce RTX 4060 Ti 16GB")
    assert specs_gpu["gpu_variant"] == "rtx4060ti"

    specs_gpu_std = extract_spec_tokens("NVIDIA GeForce RTX 4060 8GB")
    assert specs_gpu_std["gpu_variant"] == "rtx4060"


def test_parse_price_and_landed():
    p1, curr1 = parse_price("$999.99")
    assert p1 == 999.99
    assert curr1 == "USD"

    p2, curr2 = parse_price("€899")
    assert p2 == 899.00
    assert curr2 == "EUR"

    landed = calculate_landed_price(700.0, 20.0, 35.0)
    assert landed == 755.00
