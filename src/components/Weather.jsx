import { useCallback, useEffect, useState } from 'react'
import './Weather.css'
import search_icon from '../assets/search.png'
import clear_icon from '../assets/clear.png'
import cloud_icon from '../assets/cloud.png'
import drizzle_icon from '../assets/drizzle.png'
import rain_icon from '../assets/rain.png'
import snow_icon from '../assets/snow.png'
import wind_icon from '../assets/wind.png'
import humidity_icon from '../assets/humidity.png'

const allIcons = {
    "01d" : clear_icon,
    "01n" : clear_icon,
    "02d" : cloud_icon,
    "02n" : cloud_icon,
    "03d" : cloud_icon,
    "03n" : cloud_icon,
    "04d" : cloud_icon,
    "04n" : cloud_icon,
    "09d" : drizzle_icon,
    "09n" : drizzle_icon,
    "10d" : rain_icon,
    "10n" : rain_icon,
    "13d" : snow_icon,
    "13n" : snow_icon
}

const Weather = () => {

    const [weatherData, setWeatherData] = useState(null);
    const [query, setQuery] = useState('');
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
    const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
    const [suggestionError, setSuggestionError] = useState('');
    const [activeSuggestion, setActiveSuggestion] = useState(-1);

    const search = useCallback(async (city, coordinates = null) => {
        const searchedCity = city.trim();
        if(searchedCity === ""){
            alert("Please enter a city name");
            return;
        }
            try{
                const params = new URLSearchParams({
                    units: 'metric',
                    appid: import.meta.env.VITE_API_KEY
                });
                if (coordinates) {
                    params.set('lat', coordinates.lat);
                    params.set('lon', coordinates.lon);
                } else {
                    params.set('q', searchedCity);
                }
                const url = `https://api.openweathermap.org/data/2.5/weather?${params}`;
                
                const response = await fetch(url)
                const data = await response.json()

                if(!response.ok){
                    alert(data.message);
                    return;
                }
                const icon = allIcons[data.weather[0].icon]
                setWeatherData({
                    humidity: data.main.humidity,
                    windSpeed: data.wind.speed,
                    temperature: Math.floor(data.main.temp),
                    location: data.name,
                    icon: icon
                })
            }
            catch(error){
                setWeatherData(false);
                console.error('Error fetching weather data:', error)
            }
    }, [])

    useEffect(() => {
        search("London");
    }, [search])

    useEffect(() => {
        const searchedQuery = query.trim();
        if (selectedLocation) {
            setSuggestions([]);
            setSuggestionError('');
            setIsSuggestionsLoading(false);
            return undefined;
        }
        if (searchedQuery.length < 2) {
            setSuggestions([]);
            setSuggestionError('');
            setIsSuggestionsLoading(false);
            setIsSuggestionsOpen(false);
            return undefined;
        }
        const controller = new AbortController();
        const timeoutId = setTimeout(async () => {
            setIsSuggestionsLoading(true);
            setSuggestionError('');

            try {
                const params = new URLSearchParams({
                    q: searchedQuery,
                    limit: '5',
                    appid: import.meta.env.VITE_API_KEY
                });
                const response = await fetch(
                    `https://api.openweathermap.org/geo/1.0/direct?${params}`,
                    { signal: controller.signal }
                );
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Could not load city suggestions.');
                }

                setSuggestions(data);
                setActiveSuggestion(-1);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Error fetching city suggestions:', error);
                    setSuggestions([]);
                    setSuggestionError('Suggestions are unavailable. You can still search for this city.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsSuggestionsLoading(false);
                }
            }
        }, 250);

        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [query, selectedLocation]);

    const selectSuggestion = (suggestion) => {
        const details = [suggestion.name, suggestion.state, suggestion.country]
            .filter(Boolean)
            .join(', ');
        setSelectedLocation(suggestion);
        setQuery(details);
        setSuggestions([]);
        setIsSuggestionsOpen(false);
        setActiveSuggestion(-1);
        search(suggestion.name, suggestion);
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        setIsSuggestionsOpen(false);
        setActiveSuggestion(-1);
        search(query, selectedLocation);
    }

    const handleInputKeyDown = (event) => {
        if (event.key === 'ArrowDown' && suggestions.length > 0) {
            event.preventDefault();
            setIsSuggestionsOpen(true);
            setActiveSuggestion((activeSuggestion + 1) % suggestions.length);
        } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
            event.preventDefault();
            setIsSuggestionsOpen(true);
            setActiveSuggestion(
                activeSuggestion <= 0 ? suggestions.length - 1 : activeSuggestion - 1
            );
        } else if (event.key === 'Enter' && isSuggestionsOpen && activeSuggestion >= 0) {
            event.preventDefault();
            selectSuggestion(suggestions[activeSuggestion]);
        } else if (event.key === 'Escape') {
            setIsSuggestionsOpen(false);
            setActiveSuggestion(-1);
        }
    }

    return (
        <section className='weather-card' aria-label='Current weather'>
            <div className='card-heading'>
                <p className='card-kicker'>CURRENT CONDITIONS</p>
                <span className='live-badge'><span /> LIVE</span>
            </div>
            <form className='search-bar' onSubmit={handleSubmit}>
                <img src={search_icon} alt='' />
                <input
                    type='search'
                    placeholder='Search a city'
                    aria-label='Search a city'
                    role='combobox'
                    aria-autocomplete='list'
                    aria-controls='city-suggestions'
                    aria-expanded={isSuggestionsOpen}
                    aria-activedescendant={
                        activeSuggestion >= 0 ? `city-suggestion-${activeSuggestion}` : undefined
                    }
                    value={query}
                    onChange={(event) => {
                        const value = event.target.value;
                        setQuery(value);
                        setSelectedLocation(null);
                        setSuggestions([]);
                        setSuggestionError('');
                        setIsSuggestionsLoading(value.trim().length >= 2);
                        setIsSuggestionsOpen(value.trim().length >= 2);
                        setActiveSuggestion(-1);
                    }}
                    onFocus={() => {
                        if (query.trim().length >= 2 && !selectedLocation) {
                            setIsSuggestionsOpen(true);
                        }
                    }}
                    onBlur={() => setIsSuggestionsOpen(false)}
                    onKeyDown={handleInputKeyDown}
                />
                <button type='submit' aria-label='Search weather'>
                    <span aria-hidden='true'>→</span>
                </button>
                {isSuggestionsOpen && query.trim().length >= 2 && (
                    <ul className='city-suggestions' id='city-suggestions' role='listbox'>
                        {isSuggestionsLoading ? (
                            <li className='suggestion-message' role='status'>Looking for cities...</li>
                        ) : suggestionError ? (
                            <li className='suggestion-message suggestion-error' role='status'>
                                {suggestionError}
                            </li>
                        ) : suggestions.length > 0 ? (
                            suggestions.map((suggestion, index) => (
                                <li
                                    className='city-suggestion'
                                    id={`city-suggestion-${index}`}
                                    key={`${suggestion.lat}-${suggestion.lon}`}
                                    role='option'
                                    aria-selected={activeSuggestion === index}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onMouseEnter={() => setActiveSuggestion(index)}
                                    onClick={() => selectSuggestion(suggestion)}
                                >
                                    <span className='suggestion-pin' aria-hidden='true'>⌖</span>
                                    <span className='suggestion-copy'>
                                        <span className='suggestion-name'>{suggestion.name}</span>
                                        <span className='suggestion-detail'>
                                            {[suggestion.state, suggestion.country].filter(Boolean).join(', ')}
                                        </span>
                                    </span>
                                </li>
                            ))
                        ) : (
                            <li className='suggestion-message' role='status'>No matching cities found.</li>
                        )}
                    </ul>
                )}
            </form>
            {weatherData ? (
                <div className='weather-content'>
                    <div className='weather-main'>
                        <img src={weatherData.icon} alt='' className='weather-icon' />
                        <div className='temperature-wrap'>
                            <p className='temperature'>{weatherData.temperature}<span>°</span></p>
                            <p className='unit-label'>CELSIUS</p>
                        </div>
                    </div>
                    <p className='location'><span aria-hidden='true'>⌖</span>{weatherData.location}</p>
                    <div className='weather-data'>
                        <div className='weather-stat'>
                            <div className='stat-icon'>
                                <img src={humidity_icon} alt='' />
                            </div>
                            <div>
                                <p className='stat-value'>{weatherData.humidity}<span>%</span></p>
                                <span className='stat-label'>Humidity</span>
                            </div>
                        </div>
                        <div className='weather-stat'>
                            <div className='stat-icon'>
                                <img src={wind_icon} alt='' />
                            </div>
                            <div>
                                <p className='stat-value'>{weatherData.windSpeed}<span> km/h</span></p>
                                <span className='stat-label'>Wind speed</span>
                            </div>
                        </div>
                    </div>
                    <p className='card-footnote'>Live weather <span>·</span> Metric units</p>
                </div>
            ) : (
                <div className='weather-empty'>
                    <span className='empty-mark' aria-hidden='true'>＋</span>
                    <p>Search a city to see the latest conditions.</p>
                </div>
            )}
        </section>
    )
}

export default Weather
