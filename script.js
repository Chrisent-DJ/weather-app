// ================================================================
// WEATHER APP — script.js
//
// This file handles all the interactivity:
//   1. Listening for user input (typing, clicking)
//   2. Calling the OpenWeatherMap API
//   3. Displaying the results on the page
//   4. Handling errors gracefully
//   5. Geolocation (detecting user's city automatically)
//
// IMPORTANT: Replace "YOUR_API_KEY_HERE" with your real API key from
// openweathermap.org before testing!
// ================================================================


// ================================================================
// STEP 1: CONFIGURATION
// Store your API key and base URL as constants at the top.
// Constants are values that don't change throughout the program.
// "const" = constant (can't be reassigned)
// ================================================================

const API_KEY = "b49f289fe947ec246550d5291df756d4";
// ⚠️  Replace this with your actual OpenWeatherMap API key!
// Your key looks like: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
// This is the API endpoint we'll call.
// We'll add the city name and other parameters to this URL.


// ================================================================
// STEP 2: GRAB HTML ELEMENTS
//
// Before we can change what's on the page, we need to "find" the
// HTML elements using JavaScript.
//
// document.getElementById("id-name") → finds one element by its ID
// This is the most common way to grab elements in vanilla JavaScript.
//
// We store them in variables so we can reuse them easily.
// ================================================================

// Search elements
const cityInput = document.getElementById("city-input");   // The text input box
const searchBtn = document.getElementById("search-btn");   // The search button
const locationBtn = document.getElementById("location-btn"); // The "use my location" button

// Card elements (where we display the weather data)
const weatherCard = document.getElementById("weather-card");   // The whole card
const cityNameEl = document.getElementById("city-name");       // City name heading
const countryEl = document.getElementById("country");          // Country code
const currentDateEl = document.getElementById("current-date"); // Today's date
const weatherIconEl = document.getElementById("weather-icon"); // The weather image
const temperatureEl = document.getElementById("temperature");  // Main temp number
const feelsLikeEl = document.getElementById("feels-like");     // Feels like temp
const descriptionEl = document.getElementById("description");  // "partly cloudy" etc.
const humidityEl = document.getElementById("humidity");        // Humidity %
const windSpeedEl = document.getElementById("wind-speed");     // Wind km/h
const visibilityEl = document.getElementById("visibility");    // Visibility km
const pressureEl = document.getElementById("pressure");        // Pressure hPa

// UI state elements
const errorMessageEl = document.getElementById("error-message"); // Error box
const errorTextEl = document.getElementById("error-text");       // Error text inside box
const loadingEl = document.getElementById("loading");            // Spinner


// ================================================================
// STEP 3: HELPER FUNCTIONS
//
// "Helper functions" are small reusable tools that do one specific job.
// We define them first so we can use them anywhere below.
// ================================================================

/**
 * showLoading()
 * Shows the loading spinner and hides the card + error message.
 * Called when we START an API request.
 */
function showLoading() {
  // Add the "visible" CSS class — our CSS will then display: flex the spinner
  loadingEl.classList.add("visible");
  
  // Remove "visible" from card and error so they hide
  weatherCard.classList.remove("visible");
  hideError();
  
  // Disable buttons so user can't spam-click while loading
  searchBtn.disabled = true;
  locationBtn.disabled = true;
}

/**
 * hideLoading()
 * Hides the loading spinner and re-enables the buttons.
 * Called when the API request FINISHES (success or error).
 */
function hideLoading() {
  loadingEl.classList.remove("visible");
  searchBtn.disabled = false;
  locationBtn.disabled = false;
}

/**
 * showError(message)
 * Displays a red error message to the user.
 * @param {string} message - The error text to display
 */
function showError(message) {
  // Set the text content of the error span
  errorTextEl.textContent = message;
  
  // Add "visible" class — CSS changes display: none → display: block
  errorMessageEl.classList.add("visible");
  
  // Also hide the weather card when there's an error
  weatherCard.classList.remove("visible");
}

/**
 * hideError()
 * Hides the error message.
 */
function hideError() {
  errorMessageEl.classList.remove("visible");
  errorTextEl.textContent = ""; // Clear the text
}

/**
 * getCurrentDate()
 * Returns a nicely formatted date string like "Saturday, May 30, 2026"
 * Uses the built-in JavaScript Date object and Intl API (Internationalization).
 */
function getCurrentDate() {
  const now = new Date(); // Create a Date object with the current date/time
  
  // Intl.DateTimeFormat formats dates for different languages/regions
  // "en-US" means English, US format
  // We specify which parts we want: weekday, year, month, day
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",  // "Saturday"
    year: "numeric",  // "2026"
    month: "long",    // "May"
    day: "numeric"    // "30"
  }).format(now);
}

/**
 * getWeatherIcon(iconCode)
 * Converts an OpenWeatherMap icon code (like "01d") into the full image URL.
 * @param {string} iconCode - The icon code from the API response
 * @returns {string} - Full URL to the icon image
 */
function getWeatherIcon(iconCode) {
  // OpenWeatherMap provides icons at this URL.
  // "@2x" means double resolution — looks sharp on high-DPI screens.
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  // Template literals (backtick strings) let you embed variables with ${...}
}

/**
 * mpsToKmh(mps)
 * Converts meters per second to kilometers per hour.
 * The API returns wind speed in m/s, but km/h is easier to understand.
 * @param {number} mps - Speed in meters per second
 * @returns {string} - Speed in km/h, formatted to 1 decimal place
 */
function mpsToKmh(mps) {
  // Conversion: 1 m/s = 3.6 km/h
  return (mps * 3.6).toFixed(1);
  // .toFixed(1) rounds to 1 decimal place: 12.3456 → "12.3"
}

/**
 * metersToKm(meters)
 * Converts visibility from meters to kilometers.
 * @param {number} meters - Distance in meters
 * @returns {string} - Distance in km, formatted to 1 decimal place
 */
function metersToKm(meters) {
  return (meters / 1000).toFixed(1);
}


// ================================================================
// STEP 4: THE MAIN FUNCTION — displayWeather(data)
//
// This function takes the raw data object from the API and
// puts each piece of information into the correct HTML element.
//
// It's like unpacking a delivery box and putting items on shelves.
// ================================================================

/**
 * displayWeather(data)
 * Takes the API response object and updates the DOM with weather info.
 * @param {Object} data - The JSON object returned by OpenWeatherMap API
 */
function displayWeather(data) {
  // ---- Extract data from the API response ----
  // The API returns a nested object. We "destructure" what we need.
  // data.name → city name (e.g. "Manila")
  // data.sys.country → country code (e.g. "PH")
  // data.main.temp → temperature in °C
  // data.weather[0].description → e.g. "scattered clouds"
  // data.weather[0].icon → icon code e.g. "02d"
  // etc.
  const weatherMain = data.weather[0].main; // e.g. "Clouds", "Clear", "Rain"
  const cityName = data.name;
  const country = data.sys.country;
  const temp = Math.round(data.main.temp);        // Round to whole number: 32.7 → 33
  const feelsLike = Math.round(data.main.feels_like);
  const humidity = data.main.humidity;             // Already a whole number
  const description = data.weather[0].description;
  const iconCode = data.weather[0].icon;
  const windSpeed = data.wind.speed;               // In m/s — we convert below
  const visibility = data.visibility;              // In meters — we convert below
  const pressure = data.main.pressure;             // In hPa (hectopascals)
  
  // ---- Update the HTML elements ----
  // "textContent" sets the text inside an element.
  // This is safer than "innerHTML" because it escapes any HTML characters.
  
  cityNameEl.textContent = cityName;
  countryEl.textContent = country;
  currentDateEl.textContent = getCurrentDate();
  temperatureEl.textContent = temp;
  feelsLikeEl.textContent = `Feels like ${feelsLike}°C`;
  descriptionEl.textContent = description;
  humidityEl.textContent = `${humidity}%`;
  windSpeedEl.textContent = `${mpsToKmh(windSpeed)} km/h`;
  visibilityEl.textContent = `${metersToKm(visibility)} km`;
  pressureEl.textContent = `${pressure} hPa`;
  document.body.className = weatherMain.toLowerCase(); // e.g. "clouds", "clear", "rain"
  startWeatherEffect(weatherMain);   // 👈 visual effect
  playWeatherSound(weatherMain);     // 👈 sound effect
  
  // For images, we set the "src" and "alt" attributes instead of textContent
  // src = the URL of the image to display
  // alt = text description (for screen readers and if image fails to load)
  weatherIconEl.src = getWeatherIcon(iconCode);
  weatherIconEl.alt = description; // e.g. "scattered clouds"
  
  // ---- Show the card ----
  // Adding the "visible" class triggers our CSS transition to fade it in
  weatherCard.classList.add("visible");
}


// ================================================================
// STEP 5: THE API CALL FUNCTION
//
// This is the heart of the app. We use:
//   - async/await → a clean way to write code that waits for a response
//   - fetch() → the built-in JavaScript function to make HTTP requests
//   - try/catch → handles errors gracefully
//
// HOW async/await WORKS:
//   Normally, JavaScript doesn't wait — it keeps running the next line.
//   But API calls take time (the internet has delays).
//   "async" marks a function as asynchronous (it can pause and wait).
//   "await" pauses on a specific line until a promise resolves.
//   This makes async code read like normal top-to-bottom code.
// ================================================================

/**
 * fetchWeather(city)
 * Calls the OpenWeatherMap API for a given city name.
 * @param {string} city - The city name to search for
 */
async function fetchWeather(city) {
  // First check if the input is empty
  if (!city.trim()) {
    // .trim() removes whitespace from both ends: "   " becomes ""
    // !city.trim() is true if the string is empty after trimming
    showError("Please enter a city name.");
    return; // Stop the function here — don't call the API
  }
  
  showLoading(); // Show the spinner
  
  // Build the URL by adding parameters to the base URL.
  // Template literal (backticks) lets us embed variables cleanly.
  const url = `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`;
  //
  // This creates something like:
  // https://api.openweathermap.org/data/2.5/weather?q=Manila&appid=abc123&units=metric
  //
  
  // try/catch: the code in "try" runs first.
  // If ANYTHING throws an error, execution jumps to "catch".
  // This prevents the app from crashing on errors.
  try {
    
    // ----- MAKE THE API CALL -----
    // fetch() returns a "Promise" — a value that will be available later.
    // "await" pauses here until the fetch is complete.
    // The response object contains status info but not the actual data yet.
    const response = await fetch(url);
    
    // ----- PARSE THE JSON -----
    // The response body arrives as a stream of text.
    // .json() reads it and converts it to a JavaScript object.
    // This also returns a Promise, so we "await" it too.
    const data = await response.json();
    
    // ----- CHECK FOR API-LEVEL ERRORS -----
    // The API can return HTTP 200 (success) but still have an error.
    // For example, if the city doesn't exist, it returns:
    // { "cod": "404", "message": "city not found" }
    //
    // response.ok is true if HTTP status is 200-299.
    // We check it here to catch those API-level errors.
    if (!response.ok) {
      // data.message is the error description from the API
      // Example: "city not found" or "Invalid API key"
      throw new Error(data.message || "Something went wrong.");
      // "throw new Error()" creates an error and sends it to the catch block.
    }
    
    // ----- SUCCESS! Display the weather data -----
    displayWeather(data);
    
    // Clear the input box after a successful search (good UX practice)
    cityInput.value = "";
    
  } catch (error) {
    // ----- HANDLE ALL ERRORS HERE -----
    // "error" is the Error object — error.message is the description
    
    // We give users a friendly message based on the error type
    if (error.message === "city not found") {
      showError("City not found. Check the spelling and try again!");
    } else if (error.message.includes("Invalid API key")) {
      showError("API key error. Make sure you replaced YOUR_API_KEY_HERE with your actual key.");
    } else if (!navigator.onLine) {
      // navigator.onLine is a browser property — true if connected to internet
      showError("No internet connection. Please check your network.");
    } else {
      showError(`Something went wrong: ${error.message}`);
    }
    
  } finally {
    // "finally" ALWAYS runs, whether try succeeded or catch ran.
    // Perfect for cleanup code that must happen regardless.
    hideLoading(); // Always hide the spinner when done
  }
}


// ================================================================
// STEP 6: FETCH WEATHER BY COORDINATES
//
// This function is used for geolocation.
// Instead of a city name, we send latitude and longitude to the API.
// The API will find the closest city for those coordinates.
// ================================================================

/**
 * fetchWeatherByCoords(lat, lon)
 * Calls the API using GPS coordinates instead of a city name.
 * @param {number} lat - Latitude (e.g. 14.5995 for Manila)
 * @param {number} lon - Longitude (e.g. 120.9842 for Manila)
 */
async function fetchWeatherByCoords(lat, lon) {
  showLoading();
  
  // Notice: we use "lat=" and "lon=" instead of "q=" for coordinates
  const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || "Could not get weather for your location.");
    }
    
    displayWeather(data);
    
  } catch (error) {
    if (!navigator.onLine) {
      showError("No internet connection. Please check your network.");
    } else {
      showError(`Location weather failed: ${error.message}`);
    }
  } finally {
    hideLoading();
  }
}


// ================================================================
// STEP 7: GEOLOCATION FUNCTION
//
// navigator.geolocation is a built-in browser API.
// It asks the user's permission to access their device's GPS/location.
// It returns coordinates (latitude and longitude).
//
// KEY CONCEPT: Geolocation is ASYNCHRONOUS and uses CALLBACKS —
// the "success" function runs when location is found,
// the "error" function runs if something goes wrong.
// ================================================================

/**
 * getLocation()
 * Uses the browser's Geolocation API to detect the user's position
 * and then fetch weather for that location.
 */
function getLocation() {
  // First, check if the browser even supports geolocation
  // Not all browsers (especially very old ones) support it
  if (!navigator.geolocation) {
    showError("Your browser doesn't support geolocation. Try searching manually.");
    return;
  }
  
  showLoading();
  // Show loading early — geolocation can take a second or two
  
  // getCurrentPosition() takes 3 arguments:
  //   1. successCallback — called when location is found
  //   2. errorCallback — called if there's an error
  //   3. options — settings for the request
  navigator.geolocation.getCurrentPosition(
    
    // ----- SUCCESS CALLBACK -----
    // When the browser successfully gets the coordinates:
    function(position) {
      // "position" contains the coordinates object
      const lat = position.coords.latitude;   // e.g. 14.5995
      const lon = position.coords.longitude;  // e.g. 120.9842
      
      // Now fetch weather for those coordinates
      fetchWeatherByCoords(lat, lon);
    },
    
    // ----- ERROR CALLBACK -----
    // Called if something goes wrong with geolocation:
    function(error) {
      hideLoading();
      
      // GeolocationPositionError has a "code" property:
      //   1 = PERMISSION_DENIED (user said "No")
      //   2 = POSITION_UNAVAILABLE (GPS failed)
      //   3 = TIMEOUT (took too long)
      switch (error.code) {
        case error.PERMISSION_DENIED:
          showError("Location access denied. Please search manually or allow location access.");
          break;
        case error.POSITION_UNAVAILABLE:
          showError("Location unavailable. Please search by city name.");
          break;
        case error.TIMEOUT:
          showError("Location request timed out. Please try again.");
          break;
        default:
          showError("Could not get your location. Please search manually.");
      }
    },
    
    // ----- OPTIONS -----
    {
      timeout: 10000,             // Give up after 10 seconds (10000 milliseconds)
      maximumAge: 0,              // Don't use a cached position — get a fresh one
      enableHighAccuracy: false   // false = faster, uses WiFi/cell towers instead of GPS
                                  // true = slower, uses GPS chip (better for maps)
    }
  );
}


// ================================================================
// STEP 8: EVENT LISTENERS
//
// Event listeners "listen" for things that happen (events):
//   - "click" → user clicks a button
//   - "keydown" → user presses a key
//
// addEventListener(eventType, callbackFunction)
//   eventType = the name of the event as a string
//   callbackFunction = the function to run when the event fires
//
// This is the glue that connects HTML buttons to JavaScript functions.
// ================================================================

// When the Search button is clicked, get the input value and search
searchBtn.addEventListener("click", function() {
  // .value gives us the current text in the input box
  const city = cityInput.value.trim();
  fetchWeather(city);
});

// When the "Use my location" button is clicked, trigger geolocation
locationBtn.addEventListener("click", function() {
  getLocation();
});

// Listen for the "Enter" key press in the input field
// This is good UX — users expect to press Enter to search
cityInput.addEventListener("keydown", function(event) {
  // "event" is the KeyboardEvent object
  // "event.key" tells us which key was pressed
  if (event.key === "Enter") {
    // Same as clicking the search button
    const city = cityInput.value.trim();
    fetchWeather(city);
  }
});


// ================================================================
// STEP 9: PAGE LOAD — AUTO-DETECT LOCATION
//
// When the page first loads, we automatically try to detect
// the user's location so they immediately see their local weather.
//
// "window" is the global browser object representing the browser tab.
// The "load" event fires when the entire page has fully loaded.
// ================================================================

window.addEventListener("load", function() {
  // Automatically try to get the user's location when the page loads.
  // If they deny permission, they can still search manually — no problem.
  getLocation();
});

// ============================================================
// CINEMATIC WEATHER EFFECTS ENGINE
// ============================================================

const weatherCanvas = document.getElementById('weather-canvas');
const wxCtx = weatherCanvas.getContext('2d');
let wxRafId = null;
let wxParticles = { drops: [], flakes: [], clouds: [], fog: [], sunRays: [] };
let wxLightning = { active: false, alpha: 0, bolts: [] };
let wxWind = 0;
let wxFrame = 0;
let wxCurrentFx = '';

// Always fill the whole screen
function resizeWeatherCanvas() {
    weatherCanvas.width = window.innerWidth;
    weatherCanvas.height = window.innerHeight;
}
resizeWeatherCanvas();
window.addEventListener('resize', resizeWeatherCanvas);


// ------------------------------------------------------------
// PARTICLE FACTORIES — these create one particle object each
// ------------------------------------------------------------

function makeRaindrop() {
    return {
        x: Math.random() * weatherCanvas.width,
        y: Math.random() * -weatherCanvas.height,
        speed: 10 + Math.random() * 8,
        len: 14 + Math.random() * 12,
        thick: 0.8 + Math.random() * 0.7,
        op: 0.35 + Math.random() * 0.45,
        splash: null   // splash effect when it hits the bottom
    };
}

function makeSnowflake() {
    return {
        x: Math.random() * weatherCanvas.width,
        y: Math.random() * -weatherCanvas.height,
        r: 1.5 + Math.random() * 2.5,
        speed: 0.8 + Math.random() * 1.2,
        wobble: Math.random() * Math.PI * 2,        // starting angle for sine drift
        wobbleSpeed: 0.01 + Math.random() * 0.02,  // how fast it sways
        op: 0.6 + Math.random() * 0.4
    };
}

// Clouds come in 3 layers — far, mid, close — at different speeds
function makeCloud(index) {
    const layer = index % 3;
    return {
        x: -300 - Math.random() * 200,
        y: 20 + layer * 55 + Math.random() * 30,
        w: 150 + Math.random() * 180,
        h: 45 + Math.random() * 35,
        speed: layer === 0 ? 0.5 : layer === 1 ? 0.25 : 0.12,
        op: layer === 0 ? 0.18 : layer === 1 ? 0.12 : 0.08
    };
}

function makeFogLayer(index) {
    return {
        x: -weatherCanvas.width * 0.25,
        y: 60 + index * 55,
        w: weatherCanvas.width * 1.5,
        h: 40 + index * 8,
        speed: 0.15 + index * 0.05,
        op: 0.06 + index * 0.012
    };
}


// ------------------------------------------------------------
// INIT — reset particles when weather changes
// ------------------------------------------------------------

function initWeatherParticles(fx) {
    wxParticles = { drops: [], flakes: [], clouds: [], fog: [], sunRays: [] };
    wxLightning = { active: false, alpha: 0, bolts: [] };
    wxWind = fx === 'rain' ? 1.2 : fx === 'thunderstorm' ? 2.8 : 0;

    if (fx === 'rain' || fx === 'thunderstorm') {
        for (let i = 0; i < 180; i++) wxParticles.drops.push(makeRaindrop());
    }
    if (fx === 'snow') {
        for (let i = 0; i < 130; i++) wxParticles.flakes.push(makeSnowflake());
    }
    if (fx === 'clouds' || fx === 'mist') {
        for (let i = 0; i < 9; i++) wxParticles.clouds.push(makeCloud(i));
    }
    if (fx === 'mist') {
        for (let i = 0; i < 5; i++) wxParticles.fog.push(makeFogLayer(i));
    }
    if (fx === 'clear') {
        for (let i = 0; i < 16; i++) {
            wxParticles.sunRays.push({
                angle: i * (Math.PI * 2 / 16),
                speed: 0.0015 + Math.random() * 0.001
            });
        }
    }
}


// ------------------------------------------------------------
// DRAW FUNCTIONS — one per effect
// ------------------------------------------------------------

function drawRainEffect() {
    wxParticles.drops.forEach(d => {
        // Wind angle tilts the rain slightly
        wxCtx.save();
        wxCtx.translate(d.x, d.y);
        wxCtx.rotate(wxWind * 0.18);
        wxCtx.beginPath();
        wxCtx.moveTo(0, 0);
        wxCtx.lineTo(0, d.len);
        wxCtx.strokeStyle = `rgba(180, 210, 255, ${d.op})`;
        wxCtx.lineWidth = d.thick;
        wxCtx.stroke();
        wxCtx.restore();

        d.x += wxWind;
        d.y += d.speed;

        // When drop hits bottom, create a splash arc
        if (d.y > weatherCanvas.height) {
            if (Math.random() < 0.3) {
                d.splash = {
                    x: d.x,
                    y: weatherCanvas.height,
                    r: 0,
                    maxR: 4 + Math.random() * 5,
                    op: 0.6
                };
            }
            d.y = -d.len;
            d.x = Math.random() * weatherCanvas.width;
        }

        // Draw and fade the splash arc
        if (d.splash) {
            wxCtx.beginPath();
            wxCtx.arc(d.splash.x, d.splash.y, d.splash.r, Math.PI, Math.PI * 2);
            wxCtx.strokeStyle = `rgba(180, 210, 255, ${d.splash.op})`;
            wxCtx.lineWidth = 0.8;
            wxCtx.stroke();
            d.splash.r += 0.6;
            d.splash.op -= 0.07;
            if (d.splash.op <= 0) d.splash = null;
        }
    });
}

function drawSnowEffect() {
    wxParticles.flakes.forEach(f => {
        // Sine wave wobble creates realistic horizontal drift
        f.wobble += f.wobbleSpeed;
        const drift = Math.sin(f.wobble) * 0.5;

        // Soft radial gradient makes each flake look round and glowy
        const g = wxCtx.createRadialGradient(
            f.x - f.r * 0.3, f.y - f.r * 0.3, 0,
            f.x, f.y, f.r
        );
        g.addColorStop(0, `rgba(255, 255, 255, ${f.op})`);
        g.addColorStop(1, `rgba(200, 225, 255, ${f.op * 0.3})`);

        wxCtx.beginPath();
        wxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        wxCtx.fillStyle = g;
        wxCtx.fill();

        f.y += f.speed;
        f.x += drift;

        if (f.y > weatherCanvas.height) {
            f.y = -5;
            f.x = Math.random() * weatherCanvas.width;
        }
    });
}

function drawCloudEffect() {
    wxParticles.clouds.forEach(c => {
        wxCtx.save();
        wxCtx.globalAlpha = c.op;

        // Radial gradient fades the cloud edges naturally
        const g = wxCtx.createRadialGradient(
            c.x + c.w / 2, c.y, 0,
            c.x + c.w / 2, c.y, c.w * 0.7
        );
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        wxCtx.fillStyle = g;
        wxCtx.beginPath();
        wxCtx.ellipse(c.x + c.w / 2, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
        wxCtx.fill();

        wxCtx.restore();
        c.x += c.speed;
        if (c.x > weatherCanvas.width + 300) c.x = -c.w - 50;
    });
}

function drawFogEffect() {
    wxParticles.fog.forEach(f => {
        // Horizontal gradient fades fog in and out at edges
        const g = wxCtx.createLinearGradient(f.x, f.y, f.x + f.w, f.y);
        g.addColorStop(0, 'rgba(180,200,215,0)');
        g.addColorStop(0.3, `rgba(180,200,215,${f.op})`);
        g.addColorStop(0.7, `rgba(180,200,215,${f.op})`);
        g.addColorStop(1, 'rgba(180,200,215,0)');
        wxCtx.fillStyle = g;
        wxCtx.fillRect(f.x, f.y, f.w, f.h);
        f.x += f.speed;
        if (f.x > weatherCanvas.width * 0.5) f.x = -weatherCanvas.width * 0.5;
    });
}

function drawSunEffect() {
    const cx = weatherCanvas.width * 0.78;
    const cy = 70;
    const r = 34;

    // Outer warm glow halo
    const halo = wxCtx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 2.5);
    halo.addColorStop(0, 'rgba(255,220,80,0.3)');
    halo.addColorStop(0.5, 'rgba(255,140,20,0.1)');
    halo.addColorStop(1, 'rgba(255,80,0,0)');
    wxCtx.beginPath();
    wxCtx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
    wxCtx.fillStyle = halo;
    wxCtx.fill();

    // Sun disk
    const disk = wxCtx.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, r);
    disk.addColorStop(0, 'rgba(255,245,150,0.9)');
    disk.addColorStop(1, 'rgba(255,170,30,0.75)');
    wxCtx.beginPath();
    wxCtx.arc(cx, cy, r, 0, Math.PI * 2);
    wxCtx.fillStyle = disk;
    wxCtx.fill();

    // Animated rotating rays
    wxParticles.sunRays.forEach(ray => {
        ray.angle += ray.speed;
        const pulse = Math.sin(wxFrame * 0.04) * 5; // rays breathe in/out
        const x1 = cx + Math.cos(ray.angle) * (r + 8);
        const y1 = cy + Math.sin(ray.angle) * (r + 8);
        const x2 = cx + Math.cos(ray.angle) * (r + 26 + pulse);
        const y2 = cy + Math.sin(ray.angle) * (r + 26 + pulse);
        wxCtx.beginPath();
        wxCtx.moveTo(x1, y1);
        wxCtx.lineTo(x2, y2);
        wxCtx.strokeStyle = 'rgba(255,210,60,0.4)';
        wxCtx.lineWidth = 2.5;
        wxCtx.stroke();
    });
}

function triggerLightningBolt() {
    const startX = weatherCanvas.width * 0.2 + Math.random() * weatherCanvas.width * 0.6;
    const segments = [];
    let cx = startX, cy = 0;

    // Jagged path downward — each segment is slightly random
    while (cy < weatherCanvas.height * 0.75) {
        const nx = cx + (Math.random() - 0.5) * 70;
        const ny = cy + 20 + Math.random() * 30;
        segments.push({ x1: cx, y1: cy, x2: nx, y2: ny });
        cx = nx;
        cy = ny;
    }
    wxLightning = { active: true, alpha: 1, bolts: segments };
}

function drawLightningEffect() {
    if (!wxLightning.active) return;

    // Full-screen white flash
    wxCtx.fillStyle = `rgba(200,200,255,${wxLightning.alpha * 0.12})`;
    wxCtx.fillRect(0, 0, weatherCanvas.width, weatherCanvas.height);

    // Draw the jagged bolt with two layers (bright core + glow)
    wxLightning.bolts.forEach(seg => {
        wxCtx.beginPath();
        wxCtx.moveTo(seg.x1, seg.y1);
        wxCtx.lineTo(seg.x2, seg.y2);
        wxCtx.strokeStyle = `rgba(200,220,255,${wxLightning.alpha})`;
        wxCtx.lineWidth = 2 + wxLightning.alpha * 2;
        wxCtx.stroke();

        // Thin bright core
        wxCtx.strokeStyle = `rgba(255,255,255,${wxLightning.alpha * 0.7})`;
        wxCtx.lineWidth = 0.6;
        wxCtx.stroke();
    });

    wxLightning.alpha -= 0.055; // fade out
    if (wxLightning.alpha <= 0) wxLightning.active = false;
}


// ------------------------------------------------------------
// MAIN ANIMATION LOOP
// ------------------------------------------------------------

function weatherAnimationLoop() {
    wxCtx.clearRect(0, 0, weatherCanvas.width, weatherCanvas.height);
    wxFrame++;

    switch (wxCurrentFx) {
        case 'clear':
            drawSunEffect();
            break;
        case 'rain':
            drawRainEffect();
            break;
        case 'thunderstorm':
            drawRainEffect();
            // Random lightning strike chance every frame
            if (!wxLightning.active && Math.random() < 0.007) triggerLightningBolt();
            drawLightningEffect();
            break;
        case 'snow':
            drawSnowEffect();
            break;
        case 'clouds':
            drawCloudEffect();
            break;
        case 'mist':
            drawCloudEffect();
            drawFogEffect();
            break;
    }

    wxRafId = requestAnimationFrame(weatherAnimationLoop);
}

// ------------------------------------------------------------
// PUBLIC FUNCTION — call this from displayWeather()
// ------------------------------------------------------------

function startWeatherEffect(fx) {
    if (wxRafId) cancelAnimationFrame(wxRafId);
    wxCurrentFx = fx;
    initWeatherParticles(fx);
    weatherAnimationLoop();
}

// ============================================================
// WEATHER SOUND ENGINE — Web Audio API (no files needed)
// ============================================================

let audioCtx = null;
let soundNodes = [];

// Create the audio context on first user interaction
// (browsers block audio until the user clicks something)
function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

// Stop all currently playing sounds
function stopAllSounds() {
    soundNodes.forEach(n => {
        try { n.stop(); } catch(e) {}
    });
    soundNodes = [];
}

function playRainSound() {
    const ctx = getAudioContext();
    stopAllSounds();

    // Rain = white noise filtered to sound like rainfall
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1; // white noise
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Bandpass filter shapes noise into rainfall sound
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.8;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.18;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();
    soundNodes.push(source);
}

function playThunderSound() {
    playRainSound(); // rain base layer

    const ctx = getAudioContext();

    // Thunder = low rumble using oscillator + noise
    function rumble() {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(60, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 2);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 2.5);
    }

    rumble();
    // Random rumbles every 4–9 seconds
    const interval = setInterval(() => {
        if (wxCurrentFx !== 'thunderstorm') { clearInterval(interval); return; }
        rumble();
    }, 4000 + Math.random() * 5000);
}

function playWindSound() {
    const ctx = getAudioContext();
    stopAllSounds();

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Low-pass filter makes noise sound like wind
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    // LFO creates the "howling" rise and fall of wind
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.15;
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0.12;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();
    soundNodes.push(source);
}

function playClearSound() {
    const ctx = getAudioContext();
    stopAllSounds();

    // Clear = soft gentle birds / chime tones
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6

    notes.forEach((freq, i) => {
        setTimeout(() => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 1.8);
        }, i * 320);
    });
}

// ------------------------------------------------------------
// Connect sound to weather type
// ------------------------------------------------------------

function playWeatherSound(fx) {
    switch(fx) {
        case 'rain':          playRainSound();    break;
        case 'thunderstorm':  playThunderSound(); break;
        case 'snow':          playWindSound();    break;
        case 'mist':          playWindSound();    break;
        case 'clear':         playClearSound();   break;
        case 'clouds':        stopAllSounds();    break;
        default:              stopAllSounds();
    }
}
// ================================================================
// THAT'S IT! Here's a summary of how the app works end-to-end:
//
// 1. Page loads → window "load" event fires → getLocation() runs
// 2. Browser asks user: "Allow location access?"
// 3a. User allows → browser gives coordinates → fetchWeatherByCoords()
// 3b. User denies → showError(), prompts manual search
// 4. User types a city + presses Enter (or clicks Search)
// 5. fetchWeather() builds the URL and calls the API using fetch()
// 6. API returns JSON data with weather info
// 7. displayWeather() reads the data and updates the HTML elements
// 8. The card fades in with the weather info
// ================================================================
