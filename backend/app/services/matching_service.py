from typing import Dict, Any, Tuple
from rapidfuzz import fuzz
from app.utils.normalization import normalize_title, extract_spec_tokens


class ProductMatchingService:
    """
    Multi-Stage Product Matching Engine:
    1. Global Identifier Matching (SKU, MPN, UPC)
    2. Specification Conflict Validation Guardrail (Rejects storage/GPU mismatch)
    3. RapidFuzz Similarity Scoring (Strong >= 90, Possible 80-89, Different < 80)
    """

    def compare_products(self, offer_a: Dict[str, Any], offer_b: Dict[str, Any]) -> Tuple[bool, float, str, str]:
        """
        Compare two raw/normalized offer dicts.
        Returns Tuple: (is_match: bool, confidence: float, match_type: str, reason: str)
        """
        # 1. Identifier Check (SKU / MPN / UPC)
        sku_a = offer_a.get("sku")
        sku_b = offer_b.get("sku")
        if sku_a and sku_b and sku_a.strip().upper() == sku_b.strip().upper():
            return True, 1.00, "EXACT_IDENTIFIER", "Matching SKU identifier"

        upc_a = offer_a.get("upc")
        upc_b = offer_b.get("upc")
        if upc_a and upc_b and upc_a.strip() == upc_b.strip():
            return True, 1.00, "EXACT_IDENTIFIER", "Matching UPC identifier"

        # Extract normalized titles & structured specs
        title_a = offer_a.get("title", "")
        title_b = offer_b.get("title", "")

        norm_title_a = normalize_title(title_a)
        norm_title_b = normalize_title(title_b)

        specs_a = extract_spec_tokens(title_a)
        specs_b = extract_spec_tokens(title_b)

        # 2. Spec Conflict Guardrail Rejection Logic
        # GPU Model Variant Guard (e.g. RTX 4060 vs RTX 4060 Ti)
        gpu_a = specs_a.get("gpu_variant")
        gpu_b = specs_b.get("gpu_variant")
        if gpu_a and gpu_b and gpu_a != gpu_b:
            return False, 0.00, "REJECTED", f"MODEL_VARIANT_MISMATCH ({gpu_a} vs {gpu_b})"

        # Storage Mismatch Guard (e.g., 128GB vs 512GB or 500GB vs 1TB)
        storage_a = specs_a.get("storage") or offer_a.get("storage")
        storage_b = specs_b.get("storage") or offer_b.get("storage")
        if storage_a and storage_b and storage_a.lower() != storage_b.lower():
            return False, 0.00, "REJECTED", f"STORAGE_MISMATCH ({storage_a} vs {storage_b})"

        # Generation Mismatch Guard (e.g. 1 Gen vs 2 Gen)
        gen_a = specs_a.get("gen")
        gen_b = specs_b.get("gen")
        if gen_a and gen_b and gen_a != gen_b:
            return False, 0.00, "REJECTED", f"GENERATION_MISMATCH ({gen_a} vs {gen_b})"

        # 3. RapidFuzz String Distance & Similarity Scoring
        score = fuzz.token_sort_ratio(norm_title_a, norm_title_b)
        confidence = round(score / 100.0, 2)

        if score >= 90:
            return True, confidence, "STRONG", f"Strong title similarity ({score}%)"
        elif 80 <= score < 90:
            return True, confidence, "POSSIBLE", f"Possible title match ({score}% - Verify specs)"
        else:
            return False, confidence, "DIFFERENT", f"Low title similarity ({score}%)"


matching_service = ProductMatchingService()
