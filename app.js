const API_KEY="25264983150c5ae492808398dd919ab6";
// DOM Elements
const searchInput=document.querySelector('#search_input');
const searchBtn=document.querySelector('#search_btn');
const cityName=document.querySelector('#city_name');
const temperature=document.querySelector('#temperature');
const feelsLike=document.querySelector('#feels_like');
const humidity=document.querySelector('#humidity');
const windspeed=document.querySelector('#windspeed');
const weatherCondition=document.querySelector('#weather_condition');
const mapFrame=document.querySelector('#map_frame');
const dateTime=document.querySelector("#date_time");

// displaying current date and time
function CurrentDateTime() {
    const now = new Date();

    dateTime.textContent = now.toLocaleString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "numeric",
        second: "numeric"
    });
}
setInterval(CurrentDateTime, 1000);
CurrentDateTime();
// Fetching latitude and longitude using browser web api
navigator.geolocation.getCurrentPosition(
    (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetchCurrentWeatherLocation(lat, lon);
    },
    () => {
        showAlert("Location access denied. Showing default city.", "error");
        fetchWeatherDetailsByCity("Hyderabad");
    }
);


// Fetching weather details using current location (lat,lon)
async function fetchCurrentWeatherLocation(lat,lon){
    const url=`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const response=await fetch(url);
    const data=await response.json();
    console.log(data);
    cityName.textContent=`${data.name}, ${data.sys.country}`;
    temperature.textContent=`${Math.round(data.main.temp)}°C`;
    feelsLike.textContent=`Feels like: ${Math.round(data.main.feels_like)}°C`;
    humidity.textContent=`Humidity: ${data.main.humidity}%`;
    windspeed.textContent=`Windspeed: ${data.wind.speed} M/s`;
    weatherCondition.textContent=`Weather Condition: ${data.weather[0].main}`;
    showMap(data.coord.lat, data.coord.lon);
    fetchHourlyForecast(data.coord.lat, data.coord.lon);
    searchInput.value=""
}

// Fetching weather details using city name
async function fetchWeatherDetailsByCity(city){
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) {
        showAlert("City not found", "error");
        return;
    }

    cityName.textContent = `${data.name}, ${data.sys.country}`;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    feelsLike.textContent = `Feels like: ${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `Humidity: ${data.main.humidity}%`;
    windspeed.textContent = `Windspeed: ${data.wind.speed} M/s`;
    weatherCondition.textContent = `Weather Condition: ${data.weather[0].main}`;

    showMap(data.coord.lat, data.coord.lon);
    fetchHourlyForecast(data.coord.lat, data.coord.lon);

    showAlert("Weather updated", "success");
    searchInput.value = "";
}

// SearchButton Functionality
searchBtn.addEventListener("click", () => {
    const city = searchInput.value.trim();

    if (!city) {
        showAlert("Please enter a city name", "error");
        return;
    }

    fetchWeatherDetailsByCity(city);
});


// Enter functionality
searchInput.addEventListener("keydown",(e)=>{
    if(e.key==="Enter"){
        searchBtn.click()
    }
})

// function to show map based on lat,lon
function showMap(lat,lon){
    mapFrame.src=
    `https://www.google.com/maps?q=${lat},${lon}&z=11&output=embed`;
}

// function hourly forecast
async function fetchHourlyForecast(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);
    const data = await response.json();
    showHourlyForecast(data.list);
    showDailyForecast(data.list);
}
function showHourlyForecast(forecastList) {
    const container = document.getElementById("hourly_container");
    container.innerHTML = "";

    for (let i = 0; i < 8; i++) {
        const item = forecastList[i];
        // const time = item.dt_txt.split(" ")[1].slice(0,5);
        const time = new Date(item.dt * 1000)
    .toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
        const temp = Math.round(item.main.temp);
        const div = document.createElement("div");
        div.className = "hour_box";

        div.innerHTML = `
            <p>${time}</p>
            <p>${temp}°C</p>
        `;

        container.appendChild(div);
    }
}

function showDailyForecast(forecastList){
    const dailyContainer = document.getElementById("daily_container");
    dailyContainer.innerHTML = "";

    // every 8th item = next day
   for(let i = 0; i < 7 * 8; i += 8){
        const item = forecastList[i];
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString("en-IN", { weekday: "short" });
        const temp = Math.round(item.main.temp);

        const row = document.createElement("div");
        row.className = "daily_row";

        row.innerHTML = `
            <span>${day}</span>
            <span>${temp}°C</span>
        `;

        dailyContainer.appendChild(row);
    }
}
// const searchInput = document.querySelector(".search_input");

searchInput.addEventListener("input", () => {
    if (searchInput.value.trim() !== "") {
        searchInput.classList.add("has-value");
    } else {
        searchInput.classList.remove("has-value");
    }
});

function showAlert(message, type = "error") {
    const alertBox = document.getElementById("alert_box");
    const alertMsg = document.getElementById("alert_message");

    alertMsg.textContent = message;

    alertBox.classList.remove("hidden", "error", "success");
    alertBox.classList.add(type);

    // auto hide
    setTimeout(() => {
        alertBox.classList.add("hidden");
    }, 3000);
}

