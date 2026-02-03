"""Market prices service for Nakuru region."""

from datetime import datetime
from app.models.commands import Language

# Static market data for Nakuru (would be fetched from API in production)
# Prices in KES per unit
NAKURU_MARKET_PRICES = {
    "maize": {"price": 55, "unit": "kg", "trend": "stable"},
    "beans": {"price": 120, "unit": "kg", "trend": "up"},
    "potatoes": {"price": 45, "unit": "kg", "trend": "down"},
    "tomatoes": {"price": 80, "unit": "kg", "trend": "up"},
    "onions": {"price": 70, "unit": "kg", "trend": "stable"},
    "cabbage": {"price": 35, "unit": "head", "trend": "down"},
    "carrots": {"price": 60, "unit": "kg", "trend": "stable"},
    "sukuma_wiki": {"price": 15, "unit": "bunch", "trend": "stable"},
    "milk": {"price": 55, "unit": "litre", "trend": "up"},
    "eggs": {"price": 15, "unit": "piece", "trend": "stable"},
}

# Translations
CROP_NAMES = {
    "maize": {"sw": "Mahindi", "ki": "Mbari"},
    "beans": {"sw": "Maharagwe", "ki": "Mboco"},
    "potatoes": {"sw": "Viazi", "ki": "Ngwaci"},
    "tomatoes": {"sw": "Nyanya", "ki": "Nyanya"},
    "onions": {"sw": "Vitunguu", "ki": "Kitunguu"},
    "cabbage": {"sw": "Kabichi", "ki": "Kabici"},
    "carrots": {"sw": "Karoti", "ki": "Karoti"},
    "sukuma_wiki": {"sw": "Sukuma wiki", "ki": "Sukuma"},
    "milk": {"sw": "Maziwa", "ki": "Iria"},
    "eggs": {"sw": "Mayai", "ki": "Matumbi"},
}

TREND_ICONS = {
    "up": "up",
    "down": "down",
    "stable": "stable",
}


class MarketService:
    """Service for fetching market prices."""

    def get_nakuru_prices(self, language: Language = Language.ENGLISH) -> str:
        """
        Get current market prices for Nakuru.

        Args:
            language: Language for response formatting

        Returns:
            Formatted prices string for WhatsApp
        """
        today = datetime.now().strftime("%d %b %Y")

        if language == Language.SWAHILI:
            header = f"*Bei za Soko - Nakuru*\n{today}\n\n"
            lines = []
            for crop, data in NAKURU_MARKET_PRICES.items():
                name = CROP_NAMES.get(crop, {}).get("sw", crop.title())
                trend = self._get_trend_text(data["trend"], language)
                lines.append(f"- {name}: KSh {data['price']}/{data['unit']} ({trend})")

            footer = "\n\n_Bei zinaweza kubadilika. Angalia sokoni._"
            return header + "\n".join(lines) + footer

        elif language == Language.KIKUYU:
            header = f"*Bei cia Thoko - Nakuru*\n{today}\n\n"
            lines = []
            for crop, data in NAKURU_MARKET_PRICES.items():
                name = CROP_NAMES.get(crop, {}).get("ki", crop.title())
                trend = self._get_trend_text(data["trend"], language)
                lines.append(f"- {name}: KSh {data['price']}/{data['unit']} ({trend})")

            footer = "\n\n_Bei ni cingigeria. Rora thokoni._"
            return header + "\n".join(lines) + footer

        else:  # English
            header = f"*Market Prices - Nakuru*\n{today}\n\n"
            lines = []
            for crop, data in NAKURU_MARKET_PRICES.items():
                name = crop.replace("_", " ").title()
                trend = self._get_trend_text(data["trend"], language)
                lines.append(f"- {name}: KSh {data['price']}/{data['unit']} ({trend})")

            footer = "\n\n_Prices may vary. Check at local market._"
            return header + "\n".join(lines) + footer

    def _get_trend_text(self, trend: str, language: Language) -> str:
        """Get trend text in the specified language."""
        trends = {
            Language.ENGLISH: {"up": "rising", "down": "falling", "stable": "stable"},
            Language.SWAHILI: {"up": "inapanda", "down": "inashuka", "stable": "imara"},
            Language.KIKUYU: {"up": "kuambata", "down": "kurika", "stable": "imara"},
        }
        return trends.get(language, trends[Language.ENGLISH]).get(trend, trend)


def get_market_service() -> MarketService:
    """Dependency injection for MarketService."""
    return MarketService()
