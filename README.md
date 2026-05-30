# WeatherNow 🌤️

A clean, modern real-time weather app built with vanilla HTML, CSS, and JavaScript. Search any city in the world or use your browser's geolocation to instantly see current conditions.

> 🎓 Built as a portfolio project by a 3rd year IT student in the Philippines to practice JavaScript fundamentals, API integration, and responsive design.

---

## 📸 Screenshot

![WeatherNow App Screenshot](screenshot.png)
<!-- Replace screenshot.png with your actual screenshot after running the app -->
<!-- Tip: On Windows, use the Snipping Tool. On Mac, use Cmd+Shift+4. -->

---

## ✨ Features

- 🔍 **City Search** — Type any city name and press Enter or click Search
- 📍 **Auto Geolocation** — Automatically detects your location on page load
- 🌡️ **Real-Time Temperature** — Current temp + "feels like" in Celsius
- 🌥️ **Weather Icons** — Official OpenWeatherMap weather condition icons
- 💧 **Humidity** — Current relative humidity percentage
- 💨 **Wind Speed** — In km/h (converted from m/s)
- 👁️ **Visibility** — How far you can see, in kilometers
- 🔵 **Pressure** — Atmospheric pressure in hPa
- ❌ **Error Handling** — Clear messages for invalid cities, no internet, etc.
- 📱 **Mobile Responsive** — Looks great on phones, tablets, and desktops

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Page structure and semantic markup |
| **CSS3** | Styling, animations, CSS variables, Flexbox, Grid |
| **Vanilla JavaScript (ES6+)** | Logic, API calls, DOM manipulation |
| **OpenWeatherMap API** | Free weather data source |
| **Google Fonts** | Nunito + Space Grotesk typography |
| **Browser Geolocation API** | Auto-detecting user location |

**No frameworks. No libraries. No build tools.** Pure web technologies only.

---

## 🧠 JavaScript Concepts Used

This project was built to learn and practice:

- `fetch()` with `async/await` for API calls
- `try/catch/finally` for error handling
- DOM manipulation (`getElementById`, `textContent`, `classList`)
- Event listeners (`click`, `keydown`, `load`)
- Template literals (backtick strings with `${}`)
- `navigator.geolocation` API
- CSS classes toggled by JavaScript
- `Math.round()` and `.toFixed()` for number formatting
- `Intl.DateTimeFormat` for date formatting

---

## 🚀 How to Run Locally

### You only need a text editor and a browser!

**Step 1** — Clone or download this repository

```bash
# If you have Git installed:
git clone https://github.com/YOUR-USERNAME/weather-app.git
cd weather-app

# Or just download the ZIP from GitHub → Code → Download ZIP
```

**Step 2** — Get a free API key

1. Go to [openweathermap.org](https://openweathermap.org)
2. Sign up for a free account
3. Go to **My API Keys** → copy your Default key
4. Wait 10–15 minutes for the key to activate

**Step 3** — Add your API key

Open `script.js` and replace line 25:

```javascript
// BEFORE:
const API_KEY = "YOUR_API_KEY_HERE";

// AFTER (use your real key):
const API_KEY = "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6";
```

**Step 4** — Open the app

Just open `index.html` in your browser! No server needed.

```
Double-click index.html
    or
Right-click → Open with → Chrome/Firefox/Edge
```

> 💡 **Tip:** For a better development experience, install the **Live Server** extension in VS Code. It auto-refreshes the browser when you save a file.

---

## 📁 Project Structure

```
weather-app/
│
├── index.html     ← Page structure and layout
├── style.css      ← All visual styling and animations
├── script.js      ← API calls, DOM manipulation, event handling
├── README.md      ← This file
└── screenshot.png ← App screenshot (add your own!)
```

---

## 🔑 API Details

This app uses the **OpenWeatherMap Current Weather API** (free tier).

**Endpoint used:**
```
https://api.openweathermap.org/data/2.5/weather?q={city}&appid={key}&units=metric
```

**Free tier limits:** 1,000 calls/day, 60 calls/minute — more than enough for a portfolio project.

---

## 🌐 Live Demo

🔗 **[View Live App →](https://YOUR-NETLIFY-URL.netlify.app)**

<!-- Replace the URL above with your actual Netlify deployment URL -->

---

## 📦 Deployment

This app is deployed on **Netlify** (free hosting).

To deploy your own copy:
1. Push this repo to GitHub
2. Go to [netlify.com](https://netlify.com) → New site from Git
3. Connect your GitHub repo
4. Click Deploy — Netlify auto-detects HTML/CSS/JS projects

---

## 🙏 Acknowledgements

- [OpenWeatherMap](https://openweathermap.org) — Free weather API
- [Google Fonts](https://fonts.google.com) — Nunito & Space Grotesk
- Weather icons provided by OpenWeatherMap

---

## 👨‍💻 Author

**[Your Name]**
- GitHub: [@YOUR-USERNAME](https://github.com/YOUR-USERNAME)
- LinkedIn: [your-linkedin](https://linkedin.com/in/your-linkedin)
- Email: your.email@example.com

---

*Built with ❤️ from the Philippines 🇵🇭*
