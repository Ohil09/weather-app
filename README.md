# Weather App

A simple weather app built with React and Vite. Search for a city to see its current temperature, humidity, wind speed, and weather icon. As you type at least two characters, the app suggests up to five matching cities with their region and country. Choose a suggestion to get weather for that specific location, or use the arrow keys and Enter to navigate and select suggestions. The app displays temperatures in Celsius and loads London when it first opens.

## What I'm learning

I'm using this project to practice:

- Building a React interface with components, state, and hooks.
- Fetching data from an API and handling loading or error cases.
- Adding city autocomplete with a geocoding API and keyboard navigation.
- Using environment variables to configure an API key.
- Displaying data conditionally and styling a responsive interface.

## Run it locally

### Prerequisites

Install [Node.js](https://nodejs.org/) and npm, and get an API key from [OpenWeatherMap](https://openweathermap.org/api). The key is used for both weather data and city suggestions.

1. Clone the repository and move into the project folder:

   ```bash
   git clone https://github.com/Ohil09/weather-app.git
   cd weather-app
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a file named `.env.local` in the project root and add your API key:

   ```env
   VITE_API_KEY=your_openweathermap_api_key
   ```

   The `VITE_` variable is included in the browser app, so it is visible to users. Use a key intended for client-side use, restrict it through OpenWeatherMap if available, and don't commit `.env.local`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in your terminal (usually `http://localhost:5173`).
