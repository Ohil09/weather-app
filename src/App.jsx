import React from 'react'
import Weather from './components/Weather.jsx'

const App = () => {
  return (
    <div className='app'>
      <div className='page-shell'>
        <header className='site-header'>
          <a className='brand' href='/' aria-label='Skyward home'>
            <span className='brand-mark' aria-hidden='true' />
            <span>skyward</span>
          </a>
          <p className='header-note'>Weather, made simple</p>
        </header>

        <main className='hero'>
          <section className='intro'>
            <p className='eyebrow'><span /> YOUR DAY, IN VIEW</p>
            <h1>Make room for <span>blue skies.</span></h1>
            <p className='intro-copy'>
              A little snapshot of the weather, wherever you are. Search a city
              for the essentials before you head out.
            </p>
            <div className='feature-list' aria-label='Weather details'>
              <span>Current conditions</span>
              <span>City search</span>
              <span>Metric units</span>
            </div>
          </section>
          <Weather />
        </main>

        <footer className='site-footer'>
          <span>Designed for brighter days.</span>
          <span>WEATHER DATA BY OPENWEATHER</span>
        </footer>
      </div>
    </div>
  )
}

export default App
