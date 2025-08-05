const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");
const errorMessage = document.getElementById("error-message");

const locationEl = document.getElementById("location");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const APIKey = "df4517db34057a4799fd50b291d73d75";

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return;

  fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${APIKey}`
  )
    .then((res) => res.json())
    .then((data) => {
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
    })
    .catch((err) => {
      console.error("Fetch error:", err);
      weatherCard.classList.add("hidden");
      errorMessage.classList.remove("hidden");
    });
});
