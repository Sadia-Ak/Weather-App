const apiKey = "40991a825586cd6ec260c89563eb6987";
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const forecastDiv = document.getElementById("forecast");

// Get weather by city name
weatherForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
  }
});

// Get weather by current location
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeatherByCoords(latitude, longitude);
      },
      () => console.log("Location access denied.")
    );
  }
});

async function getWeather(city) {
  try {
    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=imperial`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=imperial`;

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherURL),
      fetch(forecastURL)
    ]);

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    if (weatherData.cod !== 200) {
      weatherResult.innerHTML = `<p> City not found!</p>`;
      forecastDiv.innerHTML = "";
      return;
    }

    displayWeather(weatherData);
    displayForecast(forecastData);
  } catch (error) {
    console.error("Error fetching weather data:", error);
    weatherResult.innerHTML = `<p>⚠️ Unable to fetch weather data.</p>`;
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    const weatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherURL),
      fetch(forecastURL)
    ]);

    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    displayWeather(weatherData);
    displayForecast(forecastData);
  } catch (error) {
    console.error("Error fetching weather data:", error);
  }
}

function displayWeather(data) {
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherResult.innerHTML = `
    <h2>📍 ${data.name}</h2>
    <img src="${icon}" alt="${data.weather[0].description}">
    <p><strong>Temperature 🌡️:</strong> ${data.main.temp} °F</p>
    <p><strong>Description 🌤️:</strong> ${data.weather[0].description}</p>
    <p><strong>Humidity 💧:</strong> ${data.main.humidity}%</p>
  `;
}

function displayForecast(data) {
  forecastDiv.innerHTML = "<h3>5-Day Forecast</h3>";
  const forecastList = data.list.filter((_, index) => index % 8 === 0);

  forecastList.forEach(day => {
    const date = new Date(day.dt_txt).toLocaleDateString();
    const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
    const temp = day.main.temp;
    const desc = day.weather[0].description;

    const card = document.createElement("div");
    card.classList.add("forecast-card");
    card.innerHTML = `
      <p><strong>${date}</strong></p>
      <img src="${icon}" alt="${desc}">
      <p>${temp} °F</p>
      <p>${desc}</p>
    `;
    forecastDiv.appendChild(card);
  });
}

  