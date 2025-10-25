
        const apiKey = '62f20e907cad9896a2cb96657cf19eab';
        const cities = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"];

        function showLoader(show) {
            document.getElementById("loader").style.display = show ? "block" : "none";
            if (show) document.getElementById("weatherInfo").innerHTML = "";
        }

        function displayWeather(data) {
            const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
            const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString();

            const html = `
                <img src="${icon}" alt="icon" />
                <h2>${data.name}, ${data.sys.country}</h2>
                <p><strong>${data.weather[0].description}</strong></p>
                <p>🌡 ${data.main.temp}°C (Feels like ${data.main.feels_like}°C)</p>
                <p>💧 Humidity: ${data.main.humidity}%</p>
                <p>🌬 Wind: ${data.wind.speed} m/s</p>
                <p>🌅 Sunrise: ${sunrise}</p>
                <p>🌇 Sunset: ${sunset}</p>
            `;
            document.getElementById("weatherInfo").innerHTML = html;

            loadMap(data.coord.lat, data.coord.lon);
            saveToHistory(data.name);
        }

        async function fetchWeather(query) {
            showLoader(true);
            try {
                const url = `https://api.openweathermap.org/data/2.5/weather?${query}&appid=${apiKey}&units=metric`;
                const res = await fetch(url);
                const data = await res.json();
                showLoader(false);
                if (data.cod !== 200) {
                    document.getElementById("weatherInfo").innerHTML = `<p class="error">${data.message}</p>`;
                } else {
                    displayWeather(data);
                }
            } catch {
                showLoader(false);
                document.getElementById("weatherInfo").innerHTML = `<p class="error">Failed to fetch weather.</p>`;
            }
        }

        function loadMap(lat, lon) {
            const map = document.getElementById('map');
            map.innerHTML = `<iframe width="100%" height="100%" frameborder="0" style="border:0" src="https://www.openstreetmap.org/export/embed.html?bbox=${lon-0.05}%2C${lat-0.05}%2C${lon+0.05}%2C${lat+0.05}&layer=mapnik&marker=${lat}%2C${lon}" allowfullscreen></iframe>`;
        }

        function getWeatherByInput() {
            const city = document.getElementById("locationInput").value.trim();
            if (city) fetchWeather(`q=${city}`);
        }

        function getWeatherByCurrentLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(function (position) {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    fetchWeather(`lat=${lat}&lon=${lon}`);
                }, function () {
                    alert("Geolocation is not supported by this browser or permission denied.");
                });
            } else {
                alert("Geolocation is not supported by this browser.");
            }
        }

        function saveToHistory(city) {
            let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
            if (!history.includes(city)) {
                history.unshift(city);
                if (history.length > 5) history.pop();
                localStorage.setItem("weatherHistory", JSON.stringify(history));
                loadHistory();
            }
        }

        function loadHistory() {
            const history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
            const list = document.getElementById("historyList");
            list.innerHTML = "";
            history.forEach(city => {
                const li = document.createElement("li");
                li.textContent = city;
                li.onclick = () => fetchWeather(`q=${city}`);
                list.appendChild(li);
            });
        }

        function clearHistory() {
            localStorage.removeItem("weatherHistory");
            loadHistory();
        }

        // Handle city suggestions while typing
        function showSuggestions() {
            const input = document.getElementById("locationInput");
            const suggestionsList = document.getElementById("suggestionsList");
            const query = input.value.toLowerCase();

            if (!query) {
                suggestionsList.innerHTML = "";
                return;
            }

            const filteredCities = cities.filter(city => city.toLowerCase().startsWith(query));
            suggestionsList.innerHTML = "";
            filteredCities.forEach(city => {
                const li = document.createElement("li");
                li.textContent = city;
                li.onclick = () => {
                    input.value = city;
                    suggestionsList.innerHTML = "";
                    fetchWeather(`q=${city}`);
                };
                suggestionsList.appendChild(li);
            });
        }

        window.onload = loadHistory;