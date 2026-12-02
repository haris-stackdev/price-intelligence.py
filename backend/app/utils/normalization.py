import re
from typing import Dict, Any, Optional


COMMON_BRAND_ALIASES = {
    "apple": ["apple", "iphone", "airpods", "macbook", "ipad"],
    "samsung": ["samsung", "galaxy"],
    "nvidia": ["nvidia", "geforce", "rtx", "gtx"],
    "sony": ["sony", "playstation", "ps5", "ps4"],
    "microsoft": ["microsoft", "xbox", "surface"],
}


def normalize_title(title: str) -> str:
    """
    Standardize product title for comparison:
    - lowercase
    - normalize storage (e.g. 128 gb -> 128gb)
    - normalize generation (e.g. 2nd gen -> 2 gen)
    - remove punctuation except model hyphens
    - trim excess whitespace
    """
    if not title:
        return ""

    text = title.lower()

    # Normalize storage units: 128 gb / 128-gb -> 128gb
    text = re.sub(r'(\d+)\s*(gb|tb|mb)\b', r'\1\2', text)

    # Normalize generation: 2nd gen / 2nd generation -> 2 gen
    text = re.sub(r'\b(\d+)(st|nd|rd|th)\s*gen(eration)?\b', r'\1 gen', text)

    # Replace special characters and hyphens with spaces
    text = re.sub(r'[^\w\s]', ' ', text)

    # Collapse multiple spaces
    text = re.sub(r'\s+', ' ', text).strip()

    return text


def extract_spec_tokens(title: str) -> Dict[str, Any]:
    """
    Extract critical structured specifications for guardrail matching:
    - Storage capacity (128gb, 256gb, 512gb, 1tb)
    - GPU/Model variant (e.g. rtx 4060 vs rtx 4060 ti)
    - Brand identification
    - Generation
    """
    normalized = normalize_title(title)
    specs = {
        "storage": None,
        "ram": None,
        "gpu_variant": None,
        "brand": None,
        "gen": None,
    }

    # Extract storage: 64gb, 128gb, 256gb, 512gb, 1tb, 2tb
    storage_match = re.search(r'\b(\d+(gb|tb))\b', normalized)
    if storage_match:
        specs["storage"] = storage_match.group(1)

    # Extract GPU variant: e.g. rtx 4060 ti vs rtx 4060
    gpu_ti_match = re.search(r'\b(rtx\s*\d{4}\s*ti)\b', normalized)
    if gpu_ti_match:
        specs["gpu_variant"] = gpu_ti_match.group(1).replace(" ", "")
    else:
        gpu_match = re.search(r'\b(rtx\s*\d{4})\b', normalized)
        if gpu_match:
            specs["gpu_variant"] = gpu_match.group(1).replace(" ", "")

    # Extract generation: 1 gen, 2 gen, 3 gen
    gen_match = re.search(r'\b(\d+\s*gen)\b', normalized)
    if gen_match:
        specs["gen"] = gen_match.group(1).replace(" ", "")

    # Brand detection
    for brand, aliases in COMMON_BRAND_ALIASES.items():
        if any(alias in normalized for alias in aliases):
            specs["brand"] = brand
            break

    return specs
