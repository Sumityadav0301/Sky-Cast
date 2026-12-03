const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const weatherCard = document.getElementById("weatherCard");

const $ = id => document.getElementById(id);

const weatherDescriptions = {
  0: ["Clear Sky", "☀️"],
  1: ["Mainly Clear", "🌤️"],
  2: ["Partly Cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  48: ["Rime Fog", "🌫️"],
  51: ["Light Drizzle", "🌦️"],
  53: ["Moderate Drizzle", "🌦️"],
  55: ["Heavy Drizzle", "🌧️"],
  56: ["Freezing Drizzle", "🌧️"],
  57: ["Heavy Freezing Drizzle", "🌧️"],
  61: ["Light Rain", "🌦️"],
  63: ["Moderate Rain", "🌧️"],
  65: ["Heavy Rain", "🌧️"],
  66: ["Freezing Rain", "🌧️"],
  67: ["Heavy Freezing Rain", "🌧️"],
  71: ["Light Snow", "🌨️"],
  73: ["Moderate Snow", "❄️"],
  75: ["Heavy Snow", "❄️"],
  77: ["Snow Grains", "🌨️"],
  80: ["Rain Showers", "🌦️"],
  81: ["Moderate Showers", "🌧️"],
  82: ["Heavy Showers", "⛈️"],
  85: ["Snow Showers", "🌨️"],
  86: ["Heavy Snow Showers", "❄️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with Hail", "⛈️"],
  99: ["Heavy Thunderstorm", "⛈️"]
};

function showStatus(message) {
  statusText.textContent = message;
}

function getDirection(degrees) {
  const directions = [
    "N", "NE", "E", "SE", "S", "SW", "W", "NW"
  ];

  return directions[
    Math.round(degrees / 45) % 8
  ];
}

async function getWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    showStatus("Please enter a city name.");
    cityInput.focus();
    return;
  }

  searchBtn.disabled = true;
  searchBtn.textContent = "Loading...";
  weatherCard.hidden = true;
  showStatus("Finding weather for " + city + "...");

  try {
    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) +
      "&count=1&language=en&format=json";

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Could not connect to location service.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Check the spelling.");
    }

    const place = geoData.results[0];

    const weatherUrl =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m" +
      "&timezone=auto";

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error("Could not load weather data.");
    }

    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    displayWeather(place, current);

  } catch (error) {
    showStatus(error.message || "Something went wrong. Try again.");
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

function displayWeather(place, current) {
  const weather =
    weatherDescriptions[current.weather_code] ||
    ["Unknown Weather", "🌍"];

  $("cityName").textContent = place.name;
  $("countryName").textContent =
    [place.admin1, place.country].filter(Boolean).join(", ");

  $("temperature").textContent =
    Math.round(current.temperature_2m) + "°C";

  $("condition").textContent = weather[0];
  $("weatherIcon").textContent =
    current.is_day ? weather[1] :
    (current.weather_code === 0 ? "🌙" : weather[1]);

  $("feelsLike").textContent =
    "Feels like " +
    Math.round(current.apparent_temperature) + "°C";

  $("humidity").textContent =
    current.relative_humidity_2m + "%";

  $("wind").textContent =
    current.wind_speed_10m + " km/h";

  $("direction").textContent =
    getDirection(current.wind_direction_10m);

  $("cloud").textContent =
    current.cloud_cover + "%";

  $("updated").textContent =
    "Local weather time: " +
    current.time.replace("T", " ");

  weatherCard.hidden = false;
  showStatus("Weather loaded successfully!");
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    getWeather();
  }
});

