"""Weather service using OpenWeatherMap API."""

import logging
from typing import Optional
import httpx

from app.config import get_settings
from app.models.commands import Language

logger = logging.getLogger(__name__)

# Nakuru, Kenya coordinates
NAKURU_LAT = -0.3031
NAKURU_LON = 36.0800

# Weather condition translations
WEATHER_TRANSLATIONS = {
    "Clear": {"sw": "Safi", "ki": "Theru"},
    "Clouds": {"sw": "Mawingu", "ki": "Itu"},
    "Rain": {"sw": "Mvua", "ki": "Mbura"},
    "Drizzle": {"sw": "Mvua nyepesi", "ki": "Mbura nini"},
    "Thunderstorm": {"sw": "Dhoruba", "ki": "Ngurumita"},
    "Snow": {"sw": "Theluji", "ki": "Theluji"},
    "Mist": {"sw": "Ukungu", "ki": "Kiruru"},
    "Fog": {"sw": "Ukungu mzito", "ki": "Kiruru kinene"},
}


class WeatherService:
    """Service for fetching weather data."""

    def __init__(self):
        settings = get_settings()
        self.api_key = settings.OPENWEATHER_API_KEY
        self.base_url = "https://api.openweathermap.org/data/2.5"

    async def get_nakuru_weather(self, language: Language = Language.ENGLISH) -> str:
        """
        Get current weather for Nakuru.

        Args:
            language: Language for response formatting

        Returns:
            Formatted weather string for WhatsApp
        """
        if not self.api_key:
            return self._no_api_key_message(language)

        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/weather",
                    params={
                        "lat": NAKURU_LAT,
                        "lon": NAKURU_LON,
                        "appid": self.api_key,
                        "units": "metric"
                    },
                    timeout=10.0
                )
                response.raise_for_status()
                data = response.json()

            return self._format_weather(data, language)

        except httpx.HTTPError as e:
            logger.error(f"Weather API error: {e}")
            return self._error_message(language)
        except Exception as e:
            logger.error(f"Weather service error: {e}")
            return self._error_message(language)

    def _format_weather(self, data: dict, language: Language) -> str:
        """Format weather data for WhatsApp message."""
        temp = round(data["main"]["temp"])
        feels_like = round(data["main"]["feels_like"])
        humidity = data["main"]["humidity"]
        condition = data["weather"][0]["main"]
        description = data["weather"][0]["description"]
        wind_speed = round(data["wind"]["speed"] * 3.6)  # m/s to km/h

        # Get icon
        icon = self._get_weather_icon(condition)

        if language == Language.SWAHILI:
            condition_sw = WEATHER_TRANSLATIONS.get(condition, {}).get("sw", condition)
            return f"""*Hali ya Hewa - Nakuru*

{icon} *{condition_sw}*
Joto: {temp}C (hisi kama {feels_like}C)
Unyevu: {humidity}%
Upepo: {wind_speed} km/h

_{description.capitalize()}_

*Ushauri wa Kilimo:*
{self._get_farming_advice(condition, temp, humidity, Language.SWAHILI)}"""

        elif language == Language.KIKUYU:
            condition_ki = WEATHER_TRANSLATIONS.get(condition, {}).get("ki", condition)
            return f"""*Rira - Nakuru*

{icon} *{condition_ki}*
Urugariri: {temp}C
Uruuru: {humidity}%
Ruhuho: {wind_speed} km/h

*Uhoro wa Urimi:*
{self._get_farming_advice(condition, temp, humidity, Language.KIKUYU)}"""

        else:  # English
            return f"""*Weather - Nakuru*

{icon} *{condition}*
Temperature: {temp}C (feels like {feels_like}C)
Humidity: {humidity}%
Wind: {wind_speed} km/h

_{description.capitalize()}_

*Farming Advice:*
{self._get_farming_advice(condition, temp, humidity, Language.ENGLISH)}"""

    def _get_weather_icon(self, condition: str) -> str:
        """Get emoji icon for weather condition."""
        icons = {
            "Clear": "Sun",
            "Clouds": "Cloud",
            "Rain": "Rain",
            "Drizzle": "Light Rain",
            "Thunderstorm": "Storm",
            "Snow": "Snow",
            "Mist": "Mist",
            "Fog": "Fog",
        }
        return icons.get(condition, "Weather")

    def _get_farming_advice(
        self,
        condition: str,
        temp: float,
        humidity: int,
        language: Language
    ) -> str:
        """Get weather-based farming advice."""
        advice = {
            Language.ENGLISH: {
                "rain": "Good day for planting. Avoid spraying pesticides.",
                "dry_hot": "Water crops early morning or evening. Apply mulch.",
                "cloudy": "Good conditions for transplanting seedlings.",
                "humid": "Watch for fungal diseases. Ensure good ventilation.",
            },
            Language.SWAHILI: {
                "rain": "Siku nzuri ya kupanda. Epuka kunyunyizia dawa.",
                "dry_hot": "Mwagilia mimea asubuhi au jioni. Weka matandazo.",
                "cloudy": "Hali nzuri ya kupandikiza miche.",
                "humid": "Angalia magonjwa ya kuvu. Hakikisha hewa nzuri.",
            },
            Language.KIKUYU: {
                "rain": "Muthenya mwega wa guhaanda. Tigana na dawa.",
                "dry_hot": "Ithiriria mimera ruciini kana hwaini.",
                "cloudy": "Hindi njega ya guthiurura mimera.",
                "humid": "Rora miriimu ya fungi.",
            },
        }

        lang_advice = advice.get(language, advice[Language.ENGLISH])

        if condition in ["Rain", "Drizzle", "Thunderstorm"]:
            return lang_advice["rain"]
        elif temp > 28 and humidity < 50:
            return lang_advice["dry_hot"]
        elif condition == "Clouds":
            return lang_advice["cloudy"]
        elif humidity > 70:
            return lang_advice["humid"]
        else:
            return lang_advice["cloudy"]

    def _no_api_key_message(self, language: Language) -> str:
        """Message when API key not configured."""
        if language == Language.SWAHILI:
            return "Huduma ya hali ya hewa haijawekwa. Wasiliana na msimamizi."
        elif language == Language.KIKUYU:
            return "Wira wa rira ndurathondekwo. Aria na mutongoria."
        return "Weather service not configured. Please contact support."

    def _error_message(self, language: Language) -> str:
        """Error message when API fails."""
        if language == Language.SWAHILI:
            return "Hitilafu kupata hali ya hewa. Jaribu tena baadaye."
        elif language == Language.KIKUYU:
            return "Kiriiria kuoya rira. Geria ringi thutha."
        return "Error fetching weather. Please try again later."


def get_weather_service() -> WeatherService:
    """Dependency injection for WeatherService."""
    return WeatherService()
