import React, { useEffect, useState } from 'react';
import { ApiIntegrationsConfig, HardwareSimState, NotificationItem, WeatherApiProvider } from '../types';
import { 
  CloudSun, 
  Cpu, 
  Bell, 
  RefreshCw, 
  Send, 
  Download, 
  Terminal, 
  CheckCircle, 
  Flame, 
  Wifi, 
  Server,
  Search,
  Globe,
  Key,
  MapPin,
  Wind,
  Droplets,
  Gauge,
  ExternalLink,
  Sliders,
  Check,
  Play,
  Square,
  Sun,
  Cloud,
  CloudRain,
  Snowflake,
  CloudLightning,
} from 'lucide-react';
import { generatePythonPcAgentScript } from '../utils/codeGenerator';
import type { PcAgentInfo } from '../platform/pcAgent';
import { looksLikeWindowsHost } from '../platform/windowsDrivers';
import { useLocale } from '../i18n/LocaleContext';
import { POPULAR_CITIES } from '../data/popularCities';
export { POPULAR_CITIES };

interface IntegrationsViewProps {
  apiConfig: ApiIntegrationsConfig;
  setApiConfig: React.Dispatch<React.SetStateAction<ApiIntegrationsConfig>>;
  simState: HardwareSimState;
  setSimState: React.Dispatch<React.SetStateAction<HardwareSimState>>;
}

export const IntegrationsView: React.FC<IntegrationsViewProps> = ({
  apiConfig,
  setApiConfig,
  simState,
  setSimState,
}) => {
  const { t } = useLocale();
  const [isFetchingWeather, setIsFetchingWeather] = useState(false);
  const [weatherFetchStatus, setWeatherFetchStatus] = useState<string | null>(null);

  // City Search via free Open-Meteo Geocoding
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ name: string; country: string; admin1?: string; latitude: number; longitude: number }>>([]);
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Notification input
  const [notifTitle, setNotifTitle] = useState(() => t('integ.notifDefaultTitle'));
  const [notifMessage, setNotifMessage] = useState(() => t('integ.notifDefaultBody'));

  // PC agent (Tauri desktop)
  const [esp32Host, setEsp32Host] = useState('192.168.1.150');
  const [pcAgentInfo, setPcAgentInfo] = useState<PcAgentInfo | null>(null);
  const [pcAgentBusy, setPcAgentBusy] = useState(false);
  const [pcAgentMessage, setPcAgentMessage] = useState<string | null>(null);
  const [isTauriHost, setIsTauriHost] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { isTauri } = await import('@tauri-apps/api/core');
        if (!isTauri() || cancelled) return;
        setIsTauriHost(true);
        const { getPcAgentInfo } = await import('../platform/pcAgent');
        const info = await getPcAgentInfo();
        if (!cancelled) setPcAgentInfo(info);
      } catch {
        // browser / no plugin
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Search cities online (Free Open-Meteo Geocoding API)
  const handleSearchOnlineCity = async (query: string) => {
    if (!query.trim() || query.length < 2) return;
    setIsSearchingCity(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=pl&format=json`
      );
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        setSearchResults(data.results);
        setShowSearchDropdown(true);
      } else {
        setSearchResults([]);
      }
    } catch (err) {
      console.error(t('integ.err.citySearch'), err);
    } finally {
      setIsSearchingCity(false);
    }
  };

  // Select city from geocoding search results
  const handleSelectSearchResult = (result: { name: string; country: string; latitude: number; longitude: number }) => {
    const cityName = result.name;
    setApiConfig(prev => ({
      ...prev,
      weather: {
        ...prev.weather,
        city: cityName,
        latitude: result.latitude,
        longitude: result.longitude,
      },
    }));
    setShowSearchDropdown(false);
    setCitySearchQuery('');
    fetchWeatherForCoords(result.latitude, result.longitude, cityName, apiConfig.weather.provider || 'open-meteo');
  };

  // Select preset city
  const handleSelectPresetCity = (cityKey: string) => {
    const found = POPULAR_CITIES[cityKey];
    if (!found) return;
    setApiConfig(prev => ({
      ...prev,
      weather: {
        ...prev.weather,
        city: cityKey,
        latitude: found.lat,
        longitude: found.lon,
      },
    }));
    fetchWeatherForCoords(found.lat, found.lon, cityKey, apiConfig.weather.provider || 'open-meteo');
  };

  // Change weather API provider
  const handleProviderChange = (provider: WeatherApiProvider) => {
    setApiConfig(prev => ({
      ...prev,
      weather: {
        ...prev.weather,
        provider,
      },
    }));
  };

  // Real live fetch based on selected free API provider
  const fetchWeatherForCoords = async (
    lat: number,
    lon: number,
    cityName: string,
    provider: WeatherApiProvider,
    apiKey?: string,
    customUrl?: string
  ) => {
    setIsFetchingWeather(true);
    setWeatherFetchStatus(null);
    try {
      let temperature = 18.0;
      let humidity = 60;
      let windSpeed = 12;
      let pressure = 1013;
      let condition = t('integ.wx.sunny');
      let icon: 'sun' | 'cloud' | 'rain' | 'snow' | 'thunder' = 'sun';

      if (provider === 'wttr-in') {
        // Free wttr.in API (directly by city name, e.g. Dortmund)
        const res = await fetch(`https://wttr.in/${encodeURIComponent(cityName)}?format=j1`);
        if (!res.ok) throw new Error(t('integ.err.wttr'));
        const data = await res.json();
        const current = data.current_condition?.[0];
        if (current) {
          temperature = parseFloat(current.temp_C);
          humidity = parseInt(current.humidity, 10);
          windSpeed = parseInt(current.windspeedKmph, 10);
          pressure = parseInt(current.pressure, 10);
          const desc = current.weatherDesc?.[0]?.value || t('integ.wx.fair');
          condition = desc;
          const lower = desc.toLowerCase();
          if (lower.includes('rain') || lower.includes('deszcz')) icon = 'rain';
          else if (lower.includes('cloud') || lower.includes('chmury') || lower.includes('overcast')) icon = 'cloud';
          else if (lower.includes('snow') || lower.includes('śnieg')) icon = 'snow';
          else if (lower.includes('thunder') || lower.includes('burza')) icon = 'thunder';
          else icon = 'sun';
        }
      } else if (provider === 'openweathermap') {
        const key = apiKey || apiConfig.weather.apiKey;
        if (!key) {
          throw new Error(t('integ.err.owmKey'));
        }
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&units=metric&appid=${key}`
        );
        if (!res.ok) throw new Error(`Błąd OpenWeatherMap (${res.status}): Sprawdź poprawność klucza`);
        const data = await res.json();
        temperature = data.main.temp;
        humidity = data.main.humidity;
        pressure = data.main.pressure;
        windSpeed = Math.round((data.wind?.speed || 0) * 3.6);
        condition = data.weather?.[0]?.description || t('integ.wx.fair');
        const main = data.weather?.[0]?.main?.toLowerCase() || '';
        if (main.includes('rain')) icon = 'rain';
        else if (main.includes('cloud')) icon = 'cloud';
        else if (main.includes('snow')) icon = 'snow';
        else if (main.includes('thunder')) icon = 'thunder';
        else icon = 'sun';
      } else if (provider === 'custom') {
        const targetUrl = customUrl || apiConfig.weather.customEndpoint || `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
        // Plain HTTP (e.g. homeassistant.local) bypasses WebView CSP via native GET on Tauri.
        const { fetchTextUrl } = await import('../platform/netFetch');
        let data: Record<string, unknown>;
        try {
          const body = await fetchTextUrl(targetUrl);
          data = JSON.parse(body) as Record<string, unknown>;
        } catch {
          throw new Error(t('integ.err.custom'));
        }
        const currentWeather = data.current_weather as
          | { temperature?: number; windspeed?: number }
          | undefined;
        if (currentWeather) {
          if (typeof currentWeather.temperature === 'number') {
            temperature = currentWeather.temperature;
          }
          if (typeof currentWeather.windspeed === 'number') {
            windSpeed = currentWeather.windspeed;
          }
        } else if (typeof data.temperature === 'number') {
          temperature = data.temperature;
        }
      } else {
        // Open-Meteo (default, 100% free, no API key needed)
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,surface_pressure`
        );
        if (!res.ok) throw new Error(t('integ.err.openMeteo'));
        const data = await res.json();
        const current = data.current_weather;
        temperature = current.temperature;
        windSpeed = current.windspeed;
        const code = current.weathercode;
        if (code === 0) { condition = t('integ.wx.clear'); icon = 'sun'; }
        else if (code <= 3) { condition = t('integ.wx.partly'); icon = 'cloud'; }
        else if (code >= 51 && code <= 67) { condition = t('integ.wx.rain'); icon = 'rain'; }
        else if (code >= 71 && code <= 77) { condition = t('integ.wx.snow'); icon = 'snow'; }
        else if (code >= 95) { condition = t('integ.wx.thunder'); icon = 'thunder'; }
        else { condition = t('integ.wx.cloudy'); icon = 'cloud'; }

        if (data.hourly && data.hourly.relativehumidity_2m && data.hourly.relativehumidity_2m.length > 0) {
          humidity = data.hourly.relativehumidity_2m[0];
        }
        if (data.hourly && data.hourly.surface_pressure && data.hourly.surface_pressure.length > 0) {
          pressure = Math.round(data.hourly.surface_pressure[0]);
        }
      }

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      setApiConfig(prev => ({
        ...prev,
        weather: {
          ...prev.weather,
          city: cityName,
          latitude: lat,
          longitude: lon,
          data: {
            city: cityName,
            temperature,
            condition,
            humidity,
            windSpeed,
            pressure,
            icon,
            lastUpdated: timeStr,
          },
        },
      }));

      // Update hardware simulator temperature & humidity
      setSimState(prev => ({
        ...prev,
        temperature,
        humidity,
        lastTriggerFired: `Pobrano pogodę (${provider}) dla ${cityName}: ${temperature.toFixed(1)}°C`,
      }));

      setWeatherFetchStatus(`Pomyślnie zaktualizowano (${cityName}): ${temperature.toFixed(1)}°C, ${condition}!`);
    } catch (err: any) {
      setWeatherFetchStatus(`Błąd: ${err.message || t('integ.err.fetch')}`);
    } finally {
      setIsFetchingWeather(false);
    }
  };

  const handleFetchCurrentWeather = () => {
    fetchWeatherForCoords(
      apiConfig.weather.latitude,
      apiConfig.weather.longitude,
      apiConfig.weather.city,
      apiConfig.weather.provider || 'open-meteo',
      apiConfig.weather.apiKey,
      apiConfig.weather.customEndpoint
    );
  };

  // Dispatch test notification
  const handleSendNotification = () => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title: notifTitle,
      message: notifMessage,
      time: timeStr,
      priority: 'normal',
    };

    setApiConfig(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        list: [newNotif, ...prev.notifications.list.slice(0, 4)],
      },
    }));

    setSimState(prev => ({
      ...prev,
      isDisplayAwake: true,
      lastTriggerFired: t('integ.notifTrigger'),
    }));
  };

  // Download Python PC agent script
  const handleDownloadPythonAgent = () => {
    const script = generatePythonPcAgentScript(esp32Host, apiConfig.pcMonitor.port);
    const blob = new Blob([script], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_pc_agent.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRefreshPcAgent = async () => {
    setPcAgentBusy(true);
    setPcAgentMessage(null);
    try {
      const { getPcAgentInfo } = await import('../platform/pcAgent');
      setPcAgentInfo(await getPcAgentInfo());
    } catch (err) {
      setPcAgentMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setPcAgentBusy(false);
    }
  };

  const handleStartPcAgent = async () => {
    setPcAgentBusy(true);
    setPcAgentMessage(null);
    try {
      const { startPcAgent } = await import('../platform/pcAgent');
      const info = await startPcAgent(esp32Host.trim() || '192.168.1.150', apiConfig.pcMonitor.port);
      setPcAgentInfo(info);
      setPcAgentMessage(info.hint);
    } catch (err) {
      setPcAgentMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setPcAgentBusy(false);
    }
  };

  const handleStopPcAgent = async () => {
    setPcAgentBusy(true);
    setPcAgentMessage(null);
    try {
      const { stopPcAgent, getPcAgentInfo } = await import('../platform/pcAgent');
      await stopPcAgent();
      setPcAgentInfo(await getPcAgentInfo());
      setPcAgentMessage(t('integ.agentStopped'));
    } catch (err) {
      setPcAgentMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setPcAgentBusy(false);
    }
  };

  const currentProvider = apiConfig.weather.provider || 'open-meteo';

  return (
    <div className="flex flex-col gap-6">
      {/* 3 Integration Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. API Pogody w Czasie Rzeczywistym (Z obsługą miast jak Dortmund i bezpłatnych API) */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between gap-5 shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="ui-type-title text-slate-100 flex items-center gap-2">
                <CloudSun className="ui-icon-sm text-amber-400" aria-hidden="true" />
                {t('integ.weather')}
              </h3>
              <span className={`ui-type-micro font-mono px-2 py-0.5 rounded border ${
                currentProvider === 'open-meteo' || currentProvider === 'wttr-in'
                  ? 'text-emerald-400 bg-emerald-950/60 border-emerald-800'
                  : 'text-cyan-400 bg-cyan-950/60 border-cyan-800'
              }`}>
                {currentProvider === 'open-meteo' || currentProvider === 'wttr-in' ? t('integ.badge.nokey') : t('integ.badge.free')}
              </span>
            </div>

            {/* Provider Selector Tabs */}
            <div>
              <label className="ui-type-micro font-mono text-slate-400 block mb-1.5">
                {t('integ.providerLabel')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 ui-type-micro font-mono">
                <button
                  onClick={() => handleProviderChange('open-meteo')}
                  className={`px-2 py-1.5 rounded-lg transition-all text-left flex items-center justify-between ${
                    currentProvider === 'open-meteo'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span>Open-Meteo</span>
                  {currentProvider === 'open-meteo' && <Check className="ui-icon-sm" aria-hidden="true" />}
                </button>

                <button
                  onClick={() => handleProviderChange('wttr-in')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all text-left flex items-center justify-between ${
                    currentProvider === 'wttr-in'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span>wttr.in</span>
                  {currentProvider === 'wttr-in' && <Check className="ui-icon-sm" aria-hidden="true" />}
                </button>

                <button
                  onClick={() => handleProviderChange('openweathermap')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all text-left flex items-center justify-between ${
                    currentProvider === 'openweathermap'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span>OpenWeather</span>
                  {currentProvider === 'openweathermap' && <Check className="ui-icon-sm" aria-hidden="true" />}
                </button>

                <button
                  onClick={() => handleProviderChange('custom')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all text-left flex items-center justify-between ${
                    currentProvider === 'custom'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span>{t('integ.provider.custom')}</span>
                  {currentProvider === 'custom' && <Check className="ui-icon-sm" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {/* City Preset Selection with Dortmund */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-slate-400">{t('integ.cityPick')}</label>
                <span className="ui-type-micro text-amber-400 font-mono">{t('integ.cityRegion')}</span>
              </div>
              <select
                value={POPULAR_CITIES[apiConfig.weather.city] ? apiConfig.weather.city : ''}
                onChange={e => handleSelectPresetCity(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:ring-1 focus:ring-amber-400 font-medium"
              >
                <option value="" disabled>{t('integ.cityPlaceholder')}</option>
                {Object.entries(POPULAR_CITIES).map(([key, item]) => (
                  <option key={key} value={key}>
                    {t(item.labelKey)}
                  </option>
                ))}
              </select>
            </div>

            {/* Online City Geocoding Search Input */}
            <div className="relative">
              <label className="ui-type-micro text-slate-400 block mb-1">
                {t('integ.citySearch')}
              </label>
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={citySearchQuery}
                    placeholder={t('integ.citySearchPh')}
                    onChange={e => {
                      setCitySearchQuery(e.target.value);
                      if (e.target.value.length >= 2) {
                        handleSearchOnlineCity(e.target.value);
                      } else {
                        setShowSearchDropdown(false);
                      }
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        handleSearchOnlineCity(citySearchQuery);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:ring-1 focus:ring-amber-400"
                  />
                  <Search className="ui-icon-sm text-slate-500 absolute left-2.5 top-2.5" aria-hidden="true" />
                </div>
                <button
                  type="button"
                  onClick={() => handleSearchOnlineCity(citySearchQuery)}
                  disabled={isSearchingCity}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors"
                >
                  {isSearchingCity ? <RefreshCw className="ui-icon-sm animate-spin" aria-hidden="true" /> : t('integ.search')}
                </button>
              </div>

              {/* Autocomplete Dropdown */}
              {showSearchDropdown && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-slate-950 border border-amber-500/50 rounded-xl shadow-2xl z-30 overflow-hidden divide-y divide-slate-800 text-xs">
                  {searchResults.map((result, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectSearchResult(result)}
                      className="w-full px-3 py-2 text-left hover:bg-amber-950/40 hover:text-amber-300 flex items-center justify-between text-slate-200 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="ui-icon-sm text-amber-400 shrink-0" aria-hidden="true" />
                        <span className="font-semibold">{result.name}</span>
                        {result.admin1 && <span className="text-xs text-slate-400">({result.admin1})</span>}
                      </div>
                      <span className="text-xs font-mono text-slate-400 uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {result.country} · {result.latitude.toFixed(2)}°, {result.longitude.toFixed(2)}°
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Provider Specific Options (API Key / Custom URL) */}
            {currentProvider === 'openweathermap' && (
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                    <Key className="ui-icon-sm text-cyan-400" aria-hidden="true" />
                    {t('integ.owmKey')}
                  </label>
                  <a
                    href="https://openweathermap.org/api"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <span>{t('integ.owmFree')}</span>
                    <ExternalLink className="ui-icon-sm" aria-hidden="true" />
                  </a>
                </div>
                <input
                  type="password"
                  value={apiConfig.weather.apiKey || ''}
                  placeholder={t('integ.owmPh')}
                  onChange={e => setApiConfig(prev => ({
                    ...prev,
                    weather: { ...prev.weather, apiKey: e.target.value },
                  }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono"
                />
              </div>
            )}

            {currentProvider === 'custom' && (
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-2">
                <label className="text-xs font-mono text-slate-300">{t('integ.customUrl')}</label>
                <input
                  type="text"
                  value={apiConfig.weather.customEndpoint || ''}
                  placeholder="http://homeassistant.local:8123/api/..."
                  onChange={e => setApiConfig(prev => ({
                    ...prev,
                    weather: { ...prev.weather, customEndpoint: e.target.value },
                  }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono"
                />
              </div>
            )}

            {/* Live Weather Display Card */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="ui-type-heading font-mono text-amber-300 flex items-center gap-2">
                    <span>{apiConfig.weather.data.temperature.toFixed(1)} °C</span>
                    <span className="text-amber-200/90" aria-hidden="true">
                      {apiConfig.weather.data.icon === 'sun' ? (
                        <Sun className="ui-icon-lg" />
                      ) : apiConfig.weather.data.icon === 'cloud' ? (
                        <Cloud className="ui-icon-lg" />
                      ) : apiConfig.weather.data.icon === 'rain' ? (
                        <CloudRain className="ui-icon-lg" />
                      ) : apiConfig.weather.data.icon === 'snow' ? (
                        <Snowflake className="ui-icon-lg" />
                      ) : (
                        <CloudLightning className="ui-icon-lg" />
                      )}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 mt-1">
                    <MapPin className="ui-icon-sm text-amber-400" aria-hidden="true" />
                    <span>{apiConfig.weather.city}</span>
                    <span className="text-slate-400 font-normal">· {apiConfig.weather.data.condition}</span>
                  </div>
                </div>
                <div className="text-right text-xs font-mono text-slate-400">
                  <div className="text-emerald-400 font-semibold">{currentProvider.toUpperCase()}</div>
                  <div className="ui-type-micro text-slate-500 mt-0.5">{t('integ.updated')} {apiConfig.weather.data.lastUpdated}</div>
                </div>
              </div>

              {/* Extended Metrics: Wind, Humidity, Pressure */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-xs font-mono text-slate-300">
                <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <Wind className="ui-icon-sm text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>{apiConfig.weather.data.windSpeed} km/h</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <Droplets className="ui-icon-sm text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>{apiConfig.weather.data.humidity}% {t('integ.humidity')}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                  <Gauge className="ui-icon-sm text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{apiConfig.weather.data.pressure ?? 1016} hPa</span>
                </div>
              </div>
            </div>

            {/* Refresh interval on ESP32 */}
            <div className="flex items-center justify-between text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">{t('integ.refreshEsp')}</span>
              <select
                value={apiConfig.weather.refreshIntervalMin}
                onChange={e => setApiConfig(prev => ({
                  ...prev,
                  weather: { ...prev.weather, refreshIntervalMin: Number(e.target.value) },
                }))}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
              >
                <option value={5}>{t('integ.every5')}</option>
                <option value={15}>{t('integ.every15')}</option>
                <option value={30}>{t('integ.every30')}</option>
                <option value={60}>{t('integ.every60')}</option>
              </select>
            </div>

            {weatherFetchStatus && (
              <div className="p-2 bg-slate-950 border border-slate-800 rounded-lg ui-type-micro font-mono text-cyan-300">
                {weatherFetchStatus}
              </div>
            )}
          </div>

          <button
            onClick={handleFetchCurrentWeather}
            disabled={isFetchingWeather}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-md"
          >
            <RefreshCw className={`ui-icon-sm ${isFetchingWeather ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{t('integ.fetchLive').replace('{city}', apiConfig.weather.city)}</span>
          </button>
        </div>

        {/* 2. Monitor Zasobów Komputera (PC Hardware Monitor) */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between gap-5 shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="ui-type-title text-slate-100 flex items-center gap-2">
                <Cpu className="ui-icon-sm text-cyan-400" aria-hidden="true" />
                {t('integ.pc')}
              </h3>
              <span className="ui-type-micro font-mono text-cyan-400">
                PORT {apiConfig.pcMonitor.port}
              </span>
            </div>

            <p className="text-xs text-slate-400">
              {t('integ.pcHint')}
            </p>

            <div className="flex flex-col gap-2">
              <label className="ui-type-micro text-slate-400">{t('integ.espIp')}</label>
              <input
                type="text"
                value={esp32Host}
                onChange={e => setEsp32Host(e.target.value)}
                placeholder="192.168.1.150"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-mono"
              />
              <p className="ui-type-micro text-slate-500 leading-relaxed">
                {looksLikeWindowsHost() ? t('integ.firewallHint') : t('integ.firewallHintUnix')}
              </p>
              <p className="ui-type-micro text-slate-500 leading-relaxed">
                {looksLikeWindowsHost()
                  ? t('integ.windowsExeHint')
                  : t('integ.pythonUnixHint')
                      .replace('{host}', esp32Host.trim() || '192.168.1.150')
                      .replace('{port}', String(apiConfig.pcMonitor.port))}
              </p>
            </div>

            {isTauriHost && (
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 ui-type-micro">
                  <span className="text-slate-400">{t('integ.agentLabel')}</span>
                  <span className={`font-mono ${pcAgentInfo?.running ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {pcAgentInfo?.running ? t('integ.agentRunning') : pcAgentInfo?.available ? t('integ.agentReady') : t('integ.agentMissing')}
                  </span>
                </div>
                <p className="ui-type-micro text-slate-500 leading-relaxed">
                  {pcAgentInfo?.hint || t('integ.agentChecking')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={pcAgentBusy || !pcAgentInfo?.available || pcAgentInfo?.running}
                    onClick={() => void handleStartPcAgent()}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ui-type-micro font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 disabled:opacity-40"
                  >
                    <Play className="ui-icon-sm" aria-hidden="true" />
                    {t('integ.agentStart')}
                  </button>
                  <button
                    type="button"
                    disabled={pcAgentBusy || !pcAgentInfo?.running}
                    onClick={() => void handleStopPcAgent()}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ui-type-micro font-semibold bg-slate-800 text-slate-200 border border-slate-700 disabled:opacity-40"
                  >
                    <Square className="ui-icon-sm" aria-hidden="true" />
                    {t('integ.agentStop')}
                  </button>
                  <button
                    type="button"
                    disabled={pcAgentBusy}
                    onClick={() => void handleRefreshPcAgent()}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ui-type-micro font-medium bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    <RefreshCw className={`ui-icon-sm ${pcAgentBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                    {t('integ.agentRefresh')}
                  </button>
                </div>
                {pcAgentMessage && (
                  <p className="ui-type-micro font-mono text-cyan-300/90">{pcAgentMessage}</p>
                )}
              </div>
            )}

            {/* Simulated PC Stats Sliders */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('integ.cpu')}</span>
                  <span className="font-mono text-cyan-400 font-bold">{apiConfig.pcMonitor.data.cpuUsage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={apiConfig.pcMonitor.data.cpuUsage}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setApiConfig(prev => ({
                      ...prev,
                      pcMonitor: {
                        ...prev.pcMonitor,
                        data: { ...prev.pcMonitor.data, cpuUsage: val },
                      },
                    }));
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('integ.ram')}</span>
                  <span className="font-mono text-cyan-400 font-bold">{apiConfig.pcMonitor.data.ramUsage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={apiConfig.pcMonitor.data.ramUsage}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setApiConfig(prev => ({
                      ...prev,
                      pcMonitor: {
                        ...prev.pcMonitor,
                        data: { ...prev.pcMonitor.data, ramUsage: val },
                      },
                    }));
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('integ.gpu')}</span>
                  <span className="font-mono text-cyan-400 font-bold">{apiConfig.pcMonitor.data.gpuUsage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={apiConfig.pcMonitor.data.gpuUsage}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setApiConfig(prev => ({
                      ...prev,
                      pcMonitor: {
                        ...prev.pcMonitor,
                        data: { ...prev.pcMonitor.data, gpuUsage: val },
                      },
                    }));
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">{t('integ.disk')}</span>
                  <span className="font-mono text-cyan-400 font-bold">{apiConfig.pcMonitor.data.diskUsage ?? 64}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={apiConfig.pcMonitor.data.diskUsage ?? 64}
                  onChange={e => {
                    const val = Number(e.target.value);
                    setApiConfig(prev => ({
                      ...prev,
                      pcMonitor: {
                        ...prev.pcMonitor,
                        data: { ...prev.pcMonitor.data, diskUsage: val },
                      },
                    }));
                  }}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {looksLikeWindowsHost() ? (
              <>
                <a
                  href="https://github.com/mateowoj-cpu/ESP32-App/releases/latest"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-medium transition-colors"
                >
                  <ExternalLink className="ui-icon-sm" aria-hidden="true" />
                  <span>{t('integ.downloadExe')}</span>
                </a>
                <button
                  type="button"
                  onClick={handleDownloadPythonAgent}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition-colors"
                >
                  <Download className="ui-icon-sm" aria-hidden="true" />
                  <span>{t('integ.downloadPy')}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDownloadPythonAgent}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-medium transition-colors"
                >
                  <Download className="ui-icon-sm" aria-hidden="true" />
                  <span>{t('integ.downloadPy')}</span>
                </button>
                <a
                  href="https://github.com/mateowoj-cpu/ESP32-App/releases/latest"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition-colors"
                >
                  <ExternalLink className="ui-icon-sm" aria-hidden="true" />
                  <span>{t('integ.downloadExe')}</span>
                </a>
              </>
            )}
          </div>
        </div>

        {/* 3. Powiadomienia w Czasie Rzeczywistym */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between gap-5 shadow-xl">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="ui-type-title text-slate-100 flex items-center gap-2">
                <Bell className="ui-icon-sm text-emerald-400" aria-hidden="true" />
                {t('integ.notify')}
              </h3>
              <span className="ui-type-micro font-mono text-emerald-400">
                HTTP PUSH
              </span>
            </div>

            <p className="text-xs text-slate-400">
              {t('integ.notifyHint')}
            </p>

            <div className="flex flex-col gap-2">
              <div>
                <label className="ui-type-micro text-slate-400">{t('integ.notifTitle')}</label>
                <input
                  type="text"
                  value={notifTitle}
                  onChange={e => setNotifTitle(e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="ui-type-micro text-slate-400">{t('integ.notifBody')}</label>
                <textarea
                  value={notifMessage}
                  onChange={e => setNotifMessage(e.target.value)}
                  rows={2}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-100 resize-none"
                />
              </div>
            </div>

            <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 ui-type-micro">
              <span className="text-slate-400">{t('integ.bannerDuration')}</span>
              <strong className="text-emerald-400 ml-1 font-mono">{apiConfig.notifications.displayDurationSec} {t('integ.seconds')}</strong>
            </div>
          </div>

          <button
            onClick={handleSendNotification}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-md"
          >
            <Send className="ui-icon-sm" aria-hidden="true" />
            <span>{t('integ.sendTest')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
