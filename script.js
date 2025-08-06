const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const suggestions = document.getElementById("suggestions");
const weatherCard = document.getElementById("weather-card");
const errorMessage = document.getElementById("error-message");

const locationEl = document.getElementById("location");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const geoDBApiKey = "09362d1833mshea382365b25ba80p1ef3dfjsn9de166fc4137";
const geoDBHost = "wft-geo-db.p.rapidapi.com";
const weatherAPIKey = "df4517db34057a4799fd50b291d73d75";

let debounceTimer;
let cache = {};

cityInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  const query = cityInput.value.trim();
  if (!query) {
    suggestions.classList.add("hidden");
    suggestions.innerHTML = "";
    return;
  }

  showLoadingSuggestion(); // <--- tampilkan loading

  debounceTimer = setTimeout(() => {
    if (cache[query]) {
      renderSuggestions(filterStartWith(cache[query], query));
      return;
    }

    fetch(`https://${geoDBHost}/v1/geo/cities?limit=10&namePrefix=${query}`, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": geoDBApiKey,
        "X-RapidAPI-Host": geoDBHost,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        cache[query] = data;
        renderSuggestions(filterStartWith(data, query));
      })
      .catch((err) => {
        console.error("GeoDB error:", err);
        suggestions.classList.add("hidden");
      });
  }, 500);
});

function showLoadingSuggestion() {
  suggestions.innerHTML = `<li style="padding:10px; text-align:center;">Loading...</li>`;
  suggestions.classList.remove("hidden");
}

function filterStartWith(data, query) {
  if (!data || !data.data) return data;

  const seen = new Set();
  const filtered = data.data.filter((city) => {
    const key = `${city.name},${city.countryCode}`;
    const startsWith = city.name.toLowerCase().startsWith(query.toLowerCase());

    if (!seen.has(key) && startsWith) {
      seen.add(key);
      return true;
    }
    return false;
  });

  return { data: filtered };
}

function renderSuggestions(data) {
  suggestions.innerHTML = "";
  if (!data || !data.data || data.data.length === 0) {
    suggestions.classList.add("hidden");
    return;
  }

  data.data.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = `${city.name}${city.region ? ', ' + city.region : ''}, ${city.countryCode}`;
    li.addEventListener("click", () => {
      cityInput.value = `${city.name}, ${city.countryCode}`;
      suggestions.classList.add("hidden");
      fetchWeatherByCoords(city.latitude, city.longitude);
    });
    suggestions.appendChild(li);
  });

  suggestions.classList.remove("hidden");
}

function renderSuggestions(data) {
  suggestions.innerHTML = "";
  if (!data || !data.data || data.data.length === 0) {
    suggestions.classList.add("hidden");
    return;
  }

  data.data.forEach((city) => {
    const li = document.createElement("li");
    li.textContent = `${city.name}${city.region ? ', ' + city.region : ''}, ${city.countryCode}`;
    li.addEventListener("click", () => {
      cityInput.value = `${city.name}, ${city.countryCode}`;
      suggestions.classList.add("hidden");
      fetchWeatherByCoords(city.latitude, city.longitude);
    });
    suggestions.appendChild(li);
  });

  suggestions.classList.remove("hidden");
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return;
  fetchWeather(city);
});

function fetchWeather(city) {
  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${weatherAPIKey}`)
    .then((res) => res.json())
    .then(displayWeather)
    .catch(handleError);
}

function fetchWeatherByCoords(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${weatherAPIKey}`)
    .then((res) => res.json())
    .then(displayWeather)
    .catch(handleError);
}

function displayWeather(data) {
  if (data.cod !== 200) {
    weatherCard.classList.add("hidden");
    errorMessage.classList.remove("hidden");
    return;
  }

  errorMessage.classList.add("hidden");
  weatherCard.classList.remove("hidden");

  locationEl.textContent = `${data.name}, ${data.sys.country}`;
  temperature.innerHTML = `${Math.round(data.main.temp)}°C`;
  description.textContent = data.weather[0].description;
  humidity.textContent = `Humidity: ${data.main.humidity}%`;
  wind.textContent = `Wind: ${Math.round(data.wind.speed)} km/h`;

  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = data.weather[0].main;
}

function handleError(err) {
  console.error("Fetch error:", err);
  weatherCard.classList.add("hidden");
  errorMessage.classList.remove("hidden");
}

document.addEventListener("click", (e) => {
  if (!suggestions.contains(e.target) && e.target !== cityInput) {
    suggestions.classList.add("hidden");
  }
});
