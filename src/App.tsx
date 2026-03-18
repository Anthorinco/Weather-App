import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import type { WeatherData } from './types/Weather';

const API_KEY = import.meta.env.VITE_OPENWEATHER_KEY;

/**
 * Função principal do app que busca a cidade e carrega o clima.
 * 
 * @returns {JSX.Element} JSX element
 */
function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Função principal de busca
   * 
   * @param {string} cityToSearch Cidade a ser buscada
   * @returns {Promise<void>} Promise que resolve quando a busca terminar
   */
  const fetchWeather = async (cityToSearch: string) => {
    if (!cityToSearch) return;

    setLoading(true);
    setError(null);

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityToSearch}&units=metric&appid=${API_KEY}&lang=pt_br`;
      const response = await axios.get<WeatherData>(url);
      
      // Atualiza o estado com os dados da API
      setWeather(response.data);
      // Salva a última cidade na local storage
      localStorage.setItem('lastCity', cityToSearch);
    } catch (err) {
      // Atualiza o estado com o erro
      setError("Cidade não encontrada. Tente novamente!");
      setWeather(null);
      console.error(err);
    } finally {
      // Atualiza o estado de loading
      setLoading(false);
    }
  };

  // Efeito para carregar a última cidade ao abrir o app
  useEffect(() => {
    const savedCity = localStorage.getItem('lastCity');
    if (savedCity) {
      setCity(savedCity);
      fetchWeather(savedCity);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md text-center transition-all">
        <h1 className="text-3xl font-black text-gray-800 mb-6">Weather App 🐾</h1>
        
        {/* Campo de Busca */}
        <div className="flex gap-2 mb-6">
          <input 
            type="text" 
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchWeather(city)} // Busca ao apertar Enter
            placeholder="Ex: São Paulo" 
            className="flex-1 border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 bg-gray-50"
          />
          <button 
            onClick={() => fetchWeather(city)}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all active:scale-95 disabled:bg-blue-300"
          >
            {loading ? '...' : 'Buscar'}
          </button>
        </div>

        {/* Mensagem de Erro */}
        {error && (
          <p className="text-red-500 text-sm mb-4 font-medium bg-red-50 p-2 rounded-lg">
            ⚠️ {error}
          </p>
        )}

        {/* Estado de Carregamento */}
        {loading && (
          <div className="py-10">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-400 mt-4 italic">Buscando clima...</p>
          </div>
        )}

        {/* Exibição do Clima */}
        {weather && !loading && (
          <div className="animate-in fade-in zoom-in duration-500">
            <h2 className="text-2xl font-bold text-gray-700">{weather.name}</h2>
            
            <div className="flex items-center justify-center">
              <span className="text-6xl font-black text-blue-600 my-4">
                {Math.round(weather.main.temp)}°C
              </span>
              <img 
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`} 
                alt="Clima"
                className="w-20 h-20"
              />
            </div>

            <p className="text-gray-500 capitalize font-medium">
              {weather.weather[0].description}
            </p>

            <div className="mt-6 pt-6 border-t border-gray-100 flex justify-between text-sm">
              <div className="text-gray-500">
                <p className="font-bold text-gray-700">{weather.main.humidity}%</p>
                <p>Umidade</p>
              </div>
              <div className="text-gray-500">
                <p className="font-bold text-gray-700">{Math.round(weather.main.feels_like)}°C</p>
                <p>Sensação</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;