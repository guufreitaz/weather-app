const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

const cityNameEl = document.getElementById("cityName");
const weatherDescEl = document.getElementById("weatherDesc");
const temperatureEl = document.getElementById("temperature");
const windEl = document.getElementById("wind");
const humidityEl = document.getElementById("humidity");
const feelsLikeEl = document.getElementById("feelsLike");
const forecastEl = document.getElementById("forecast");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    showMessage("Please enter a city name.");
    return;
  }

  showMessage("Loading...");
  weatherResult.classList.add("hidden");

  try {
    const location = await getCoordinates(city);

    if (!location) {
      showMessage("City not found.");
      return;
    }

    const weatherData = await getWeather(location.latitude, location.longitude);
    renderWeather(location, weatherData);
    showMessage("");
  } catch (error) {
    showMessage("An error occurred while fetching weather data.");
    console.error(error);
  }
});

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }

  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&forecast_days=5`;

  const response = await fetch(url);
  return await response.json();
}

function renderWeather(location, data) {
  const current = data.current;
  const daily = data.daily;

  cityNameEl.textContent = `${location.name}, ${location.country}`;
  weatherDescEl.textContent = getWeatherDescription(current.weather_code);
  temperatureEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  windEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

  forecastEl.innerHTML = "";

  daily.time.forEach((date, index) => {
    const card = document.createElement("div");
    card.className = "forecast-card";

    card.innerHTML = `
      <div class="day">${formatDay(date)}</div>
      <div class="temp">${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°</div>
      <div class="condition">${getWeatherDescription(daily.weather_code[index])}</div>
    `;

    forecastEl.appendChild(card);
  });

  weatherResult.classList.remove("hidden");
}

function showMessage(text) {
  message.textContent = text;
}

function formatDay(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
  };

  return weatherCodes[code] || "Unknown weather";
}