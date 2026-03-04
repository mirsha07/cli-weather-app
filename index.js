const city = process.argv[2];

if (!city) {
  console.log("❌ Please provide a city name.");
  console.log('Example: node index.js "London"');
  process.exit(1);
}

async function getCoordinates(cityName) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1`;

  const response = await fetch(geoUrl);
  if (!response.ok) {
    throw new Error("Failed to fetch location data.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found.");
  }

  return {
    latitude: data.results[0].latitude,
    longitude: data.results[0].longitude,
    name: data.results[0].name
  };
}

function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    61: "Rain",
    71: "Snow fall"
  };

  return weatherCodes[code] || "Unknown weather";
}

async function getWeather() {
  try {
    const { latitude, longitude, name } = await getCoordinates(city);

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

    const response = await fetch(weatherUrl);

    if (!response.ok) {
      throw new Error("Failed to fetch weather data.");
    }

    const data = await response.json();

    const temperature = data.current_weather.temperature;
    const weatherCode = data.current_weather.weathercode;

    const description = getWeatherDescription(weatherCode);

    console.log(`🌤 Weather in ${name}: ${temperature}°C, ${description}`);

  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

getWeather();