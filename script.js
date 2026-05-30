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

const API_KEY = "YOUR_API_KEY_HERE";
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
