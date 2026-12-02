import re


def is_valid_url(url: str) -> bool:
    if not url or not isinstance(url, str):
        return False
    regex = re.compile(
        r'^(?:http|ftp)s?://'  # http:// or https://
        r'(?:(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+(?:[A-Z]{2,6}\.?|[A-Z0-9-]{2,}\.?)|'  # domain...
        r'localhost|'  # localhost...
        r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'  # ...or ip
        r'(?::\d+)?'  # optional port
        r'(?:/?|[/?]\S+)$', re.IGNORECASE)
    return re.match(regex, url) is not None


def sanitize_query(query: str) -> str:
    if not query:
        return ""
    # Strip dangerous HTML/script tags and collapse spaces
    sanitized = re.sub(r'<[^>]*>', '', query)
    return sanitized.strip()
