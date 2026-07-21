import { useCallback, useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import type { WeatherData } from './types/Weather';

const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY;
const OPENWEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';

type SearchFormProps = {
  city: string;
  error: string | null;
  loading: boolean;
  onCityChange: (city: string) => void;
  onSubmit: () => void;
};

type ErrorStateProps = {
  message: string;
  loading: boolean;
  canRetry: boolean;
  onRetry: () => void;
};

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function WeatherMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40">
      <path d="M14.5 28.5h14a6 6 0 0 0 .6-12 9.5 9.5 0 0 0-18.2 2.1 5 5 0 0 0 3.6 9.9Z" />
      <path d="M11 9.5 8.5 7M6 15H2.5M17 6V2.5" />
    </svg>
  );
}

function SearchForm({
  city,
  error,
  loading,
  onCityChange,
  onSubmit,
}: SearchFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="search-form" onSubmit={handleSubmit} role="search">
      <label htmlFor="city-search">Buscar cidade</label>
      <div className="search-controls">
        <div className="input-wrap">
          <MapPinIcon />
          <input
            id="city-search"
            type="search"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            placeholder="Ex.: Maceió"
            autoComplete="address-level2"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'search-help search-error' : 'search-help'}
          />
        </div>
        <button type="submit" disabled={loading || city.trim().length === 0}>
          <SearchIcon />
          <span>{loading ? 'Buscando' : 'Consultar clima'}</span>
        </button>
      </div>
      <p id="search-help">Digite uma cidade para ver as condições neste momento.</p>
    </form>
  );
}

function WeatherPanel({ weather }: { weather: WeatherData }) {
  const condition = weather.weather[0];
  const metrics = [
    { label: 'Sensação', value: `${Math.round(weather.main.feels_like)}°C` },
    { label: 'Mínima', value: `${Math.round(weather.main.temp_min)}°C` },
    { label: 'Máxima', value: `${Math.round(weather.main.temp_max)}°C` },
    { label: 'Umidade', value: `${weather.main.humidity}%` },
    { label: 'Vento', value: `${Math.round(weather.wind.speed * 3.6)} km/h` },
  ];

  return (
    <article className="weather-panel" aria-labelledby="weather-city">
      <section className="current-weather">
        <div className="current-weather__topline">
          <span>Condições atuais</span>
          <span className="live-status"><i /> Agora</span>
        </div>

        <div className="location">
          <MapPinIcon />
          <h2 id="weather-city">{weather.name}</h2>
        </div>

        <div className="temperature-block">
          <img
            src={`https://openweathermap.org/img/wn/${condition.icon}@2x.png`}
            alt=""
            aria-hidden="true"
          />
          <div>
            <p className="temperature">{Math.round(weather.main.temp)}°</p>
            <p className="condition">{condition.description}</p>
          </div>
        </div>

        <p className="weather-note">
          Leitura atual para orientar seu dia, com temperatura, umidade e vento em um só lugar.
        </p>
      </section>

      <section className="weather-details" aria-labelledby="details-title">
        <div className="details-heading">
          <div>
            <p className="eyebrow">Detalhes</p>
            <h3 id="details-title">Visão rápida</h3>
          </div>
          <span>°C</span>
        </div>

        <dl className="metrics-list">
          {metrics.map((metric) => (
            <div className="metric" key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>{metric.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}

function LoadingState() {
  return (
    <section className="weather-panel loading-panel" role="status" aria-label="Buscando clima">
      <div className="loading-summary">
        <span className="skeleton skeleton-label" />
        <span className="skeleton skeleton-city" />
        <div className="loading-temperature">
          <span className="skeleton skeleton-icon" />
          <span className="skeleton skeleton-number" />
        </div>
        <span className="skeleton skeleton-copy" />
      </div>
      <div className="loading-details">
        <div className="loading-title">
          <span className="skeleton skeleton-label" />
          <span className="skeleton skeleton-city" />
        </div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="loading-metric" key={index}>
            <span className="skeleton skeleton-label" />
            <span className="skeleton skeleton-value" />
          </div>
        ))}
      </div>
      <span className="sr-only">Buscando informações meteorológicas.</span>
    </section>
  );
}

function EmptyState() {
  return (
    <section className="state-panel" aria-labelledby="empty-title">
      <div className="state-icon"><WeatherMark /></div>
      <p className="eyebrow">Pronto para consultar</p>
      <h2 id="empty-title">O clima da sua cidade começa aqui.</h2>
      <p>Use a busca acima. Temperatura, sensação, umidade e vento aparecem na hora.</p>
    </section>
  );
}

function ErrorState({ message, loading, canRetry, onRetry }: ErrorStateProps) {
  return (
    <section className="state-panel error-panel" role="alert" aria-labelledby="error-title">
      <div className="error-symbol" aria-hidden="true">!</div>
      <p className="eyebrow">Não foi possível consultar</p>
      <h2 id="error-title">Confira a cidade e tente de novo.</h2>
      <p id="search-error">{message}</p>
      <button type="button" onClick={onRetry} disabled={loading || !canRetry}>
        Tentar novamente
      </button>
    </section>
  );
}

function App() {
  const [city, setCity] = useState(() => localStorage.getItem('lastCity') ?? '');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = useCallback(async (cityToSearch: string) => {
    const normalizedCity = cityToSearch.trim();
    if (!normalizedCity) return;

    setLoading(true);
    setError(null);

    try {
      if (!API_KEY) {
        throw new Error('missing-api-key');
      }

      const response = await axios.get<WeatherData>(OPENWEATHER_URL, {
        params: {
          q: normalizedCity,
          units: 'metric',
          appid: API_KEY,
          lang: 'pt_br',
        },
      });

      setWeather(response.data);
      setCity(normalizedCity);
      localStorage.setItem('lastCity', normalizedCity);
    } catch (requestError) {
      const isNotFound = axios.isAxiosError(requestError) && requestError.response?.status === 404;

      setError(
        isNotFound
          ? 'Cidade não encontrada. Verifique o nome informado.'
          : 'Serviço indisponível no momento. Aguarde alguns instantes e tente novamente.',
      );
      setWeather(null);
      console.error(requestError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedCity = localStorage.getItem('lastCity');
    if (savedCity) void fetchWeather(savedCity);
  }, [fetchWeather]);

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    if (error) setError(null);
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand" aria-label="Tempo agora">
          <span className="brand-mark"><WeatherMark /></span>
          <span>Tempo<span>agora</span></span>
        </div>
        <p><i /> Dados meteorológicos em tempo real</p>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Previsão local</p>
            <h1 id="page-title">Como está o tempo agora?</h1>
          </div>
          <SearchForm
            city={city}
            error={error}
            loading={loading}
            onCityChange={handleCityChange}
            onSubmit={() => void fetchWeather(city)}
          />
        </section>

        <div className="results" aria-live="polite" aria-busy={loading}>
          {loading ? <LoadingState /> : null}
          {!loading && error ? (
            <ErrorState
              message={error}
              loading={loading}
              canRetry={city.trim().length > 0}
              onRetry={() => void fetchWeather(city)}
            />
          ) : null}
          {!loading && !error && weather ? <WeatherPanel weather={weather} /> : null}
          {!loading && !error && !weather ? <EmptyState /> : null}
        </div>
      </main>

      <footer>
        <span>Temperaturas em Celsius</span>
        <span>Fonte: OpenWeather</span>
      </footer>
    </div>
  );
}

export default App;
