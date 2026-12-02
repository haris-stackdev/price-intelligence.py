import re
from typing import Tuple, Dict, Optional

CURRENCY_SYMBOLS: Dict[str, str] = {
    "$": "USD",
    "€": "EUR",
    "£": "GBP",
    "₹": "INR",
    "PKR": "PKR",
    "RS": "PKR",
    "RS.": "PKR",
    "CAD": "CAD",
    "AUD": "AUD",
}

# Configurable static exchange rates relative to USD (USD = 1.0)
EXCHANGE_RATES: Dict[str, float] = {
    "USD": 1.0,
    "EUR": 1.09,
    "GBP": 1.28,
    "CAD": 0.74,
    "AUD": 0.66,
    "INR": 0.012,
    "PKR": 0.0036,
}


def parse_price(price_input: Any) -> Tuple[float, str]:
    """
    Parse raw price input into numeric float and currency code.
    Example:
    '$999.99' -> (999.99, 'USD')
    '€899' -> (899.00, 'EUR')
    'PKR 299,999' -> (299999.00, 'PKR')
    """
    if isinstance(price_input, (int, float)):
        return float(price_input), "USD"

    if not price_input or not isinstance(price_input, str):
        return 0.0, "USD"

    cleaned_str = price_input.strip()
    detected_currency = "USD"

    for symbol, code in CURRENCY_SYMBOLS.items():
        if symbol.lower() in cleaned_str.lower():
            detected_currency = code
            break

    # Extract digits, decimal points
    numeric_str = re.sub(r'[^\d.]', '', cleaned_str.replace(',', ''))
    try:
        numeric_val = float(numeric_str) if numeric_str else 0.0
    except ValueError:
        numeric_val = 0.0

    return numeric_val, detected_currency


def calculate_landed_price(product_price: float, shipping_cost: float = 0.0, taxes: float = 0.0) -> float:
    """
    Calculate total landed cost: product_price + shipping_cost + taxes.
    """
    return round(float(product_price) + float(shipping_cost) + float(taxes), 2)


def convert_currency(amount: float, from_currency: str, to_currency: str = "USD") -> float:
    """
    Convert amount from source currency to target currency using configured exchange rates.
    """
    from_curr = from_currency.upper()
    to_curr = to_currency.upper()

    if from_curr == to_curr:
        return amount

    from_rate = EXCHANGE_RATES.get(from_curr, 1.0)
    to_rate = EXCHANGE_RATES.get(to_curr, 1.0)

    amount_in_usd = amount * from_rate
    converted = amount_in_usd / to_rate
    return round(converted, 2)
