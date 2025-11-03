// Servicio para obtener información de zonas horarias usando WorldTimeAPI y fallbacks
const BASE_URL = 'https://worldtimeapi.org/api';

// Lista de países/zonas que queremos mostrar con información de offset para fallback
export const TIMEZONES = [
  { name: 'Nueva York', timezone: 'America/New_York', flag: '🇺🇸', offsetHours: -5 },
  { name: 'Londres', timezone: 'Europe/London', flag: '🇬🇧', offsetHours: 0 },
  { name: 'Tokio', timezone: 'Asia/Tokyo', flag: '🇯🇵', offsetHours: 9 },
  { name: 'Sydney', timezone: 'Australia/Sydney', flag: '🇦🇺', offsetHours: 11 },
  { name: 'Ciudad de México', timezone: 'America/Mexico_City', flag: '🇲🇽', offsetHours: -6 },
  { name: 'Bogotá', timezone: 'America/Bogota', flag: '🇨🇴', offsetHours: -5 },
  { name: 'París', timezone: 'Europe/Paris', flag: '🇫🇷', offsetHours: 1 },
  { name: 'Singapur', timezone: 'Asia/Singapore', flag: '🇸🇬', offsetHours: 8 }
];

/**
 * Obtiene la información de zona horaria para una timezone específica
 * @param {string} timezone - La timezone (ej: 'America/New_York')
 * @param {number} offsetHours - Offset en horas para respaldo
 * @returns {Promise<Object>} - Información de la zona horaria
 */
export async function getTimezoneData(timezone, offsetHours = 0) {
  try {
    const response = await fetch(`${BASE_URL}/timezone/${timezone}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      mode: 'cors'
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Crear un objeto Date a partir del datetime de la API
    const dateTime = new Date(data.datetime);
    
    return {
      timezone: data.timezone,
      datetime: dateTime,
      utc_offset: data.utc_offset,
      day_of_week: data.day_of_week,
      day_of_year: data.day_of_year,
      week_number: data.week_number
    };
  } catch (error) {
    console.error(`Error obteniendo datos para ${timezone}:`, error);
    
    // Si falla la API, crear un tiempo aproximado usando el offset conocido
    return createFallbackTime(timezone, offsetHours);
  }
}

/**
 * Crea un tiempo de respaldo cuando la API falla
 * @param {string} timezone - La timezone
 * @param {number} offsetHours - Offset en horas para respaldo
 * @returns {Object} - Objeto con tiempo estimado
 */
function createFallbackTime(timezone, offsetHours = 0) {
  try {
    // Usar la API de Intl.DateTimeFormat para obtener la hora en la zona específica
    const now = new Date();
    
    // Intentar usar la timezone nativa del navegador primero
    try {
      const localTime = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).formatToParts(now);
      
      // Construir fecha a partir de las partes
      const timeObj = localTime.reduce((acc, part) => {
        acc[part.type] = part.value;
        return acc;
      }, {});
      
      const localDateTime = new Date(
        parseInt(timeObj.year),
        parseInt(timeObj.month) - 1,
        parseInt(timeObj.day),
        parseInt(timeObj.hour),
        parseInt(timeObj.minute),
        parseInt(timeObj.second)
      );
      
      // Calcular offset aproximado
      const utcTime = now.getTime();
      const localTimeMs = localDateTime.getTime();
      const calculatedOffset = Math.round((localTimeMs - utcTime) / (1000 * 60 * 60));
      const offsetString = calculatedOffset >= 0 ? `+${calculatedOffset.toString().padStart(2, '0')}:00` : `${calculatedOffset.toString().padStart(3, '0')}:00`;
      
      return {
        timezone: timezone,
        datetime: now, // Usar la hora actual para que se formatee correctamente con la timezone
        utc_offset: offsetString,
        day_of_week: now.getDay(),
        day_of_year: Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000),
        week_number: Math.ceil(Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000) / 7),
        fallback: true
      };
    } catch (intlError) {
      // Si falla Intl, usar offset manual
      const offsetMs = offsetHours * 60 * 60 * 1000;
      const utcTime = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
      const targetTime = new Date(utcTime + offsetMs);
      
      const offsetString = offsetHours >= 0 ? `+${offsetHours.toString().padStart(2, '0')}:00` : `${offsetHours.toString().padStart(3, '0')}:00`;
      
      return {
        timezone: timezone,
        datetime: now, // Usar la hora actual para que se formatee correctamente con la timezone
        utc_offset: offsetString,
        day_of_week: targetTime.getDay(),
        day_of_year: Math.floor((targetTime - new Date(targetTime.getFullYear(), 0, 0)) / 86400000),
        week_number: Math.ceil(Math.floor((targetTime - new Date(targetTime.getFullYear(), 0, 0)) / 86400000) / 7),
        fallback: true
      };
    }
  } catch (error) {
    console.error('Error creando tiempo de fallback:', error);
    throw new Error('No se pudo obtener la hora');
  }
}

/**
 * Obtiene datos de todas las zonas horarias configuradas
 * @returns {Promise<Array>} - Array con información de todas las zonas
 */
export async function getAllTimezonesData() {
  const promises = TIMEZONES.map(async (tz) => {
    try {
      const data = await getTimezoneData(tz.timezone, tz.offsetHours);
      return {
        ...tz,
        ...data,
        error: null
      };
    } catch (error) {
      console.error(`Error específico para ${tz.name}:`, error);
      return {
        ...tz,
        error: `No disponible: ${error.message}`,
        datetime: null,
        timezone: tz.timezone
      };
    }
  });
  
  try {
    const results = await Promise.all(promises);
    console.log('Resultados obtenidos:', results);
    return results;
  } catch (error) {
    console.error('Error general obteniendo datos de zonas horarias:', error);
    // Retornar al menos las zonas con errores para mostrar algo en la UI
    return TIMEZONES.map(tz => ({
      ...tz,
      error: 'Servicio no disponible',
      datetime: null
    }));
  }
}