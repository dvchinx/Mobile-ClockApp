// Componente para mostrar información de una zona horaria específica

/**
 * Formatea la fecha y hora de manera legible para una zona horaria específica
 * @param {Date} date - Fecha a formatear
 * @param {string} timezone - Zona horaria (ej: 'America/New_York')
 * @returns {Object} - Objeto con fecha y hora formateadas
 */
function formatDateTime(date, timezone) {
  if (!date || !timezone) return { date: 'N/A', time: 'N/A' };
  
  try {
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: timezone
    };
    
    const timeOptions = {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: timezone
    };
    
    return {
      date: date.toLocaleDateString('es-ES', options),
      time: date.toLocaleTimeString('es-ES', timeOptions)
    };
  } catch (error) {
    console.error('Error formateando fecha para timezone:', timezone, error);
    return { date: 'N/A', time: 'N/A' };
  }
}

/**
 * Crea el HTML para una tarjeta de zona horaria
 * @param {Object} timezoneInfo - Información de la zona horaria
 * @returns {string} - HTML de la tarjeta
 */
export function createTimezoneCard(timezoneInfo) {
  const { name, flag, datetime, utc_offset, error, timezone, fallback } = timezoneInfo;
  
  if (error) {
    return `
      <div class="timezone-card error">
        <div class="timezone-header">
          <span class="flag">${flag}</span>
          <h3>${name}</h3>
        </div>
        <div class="timezone-content">
          <p class="error-message">${error}</p>
        </div>
      </div>
    `;
  }
  
  const { date, time } = formatDateTime(datetime, timezone);
  const fallbackWarning = fallback ? '<div class="fallback-warning">⚠️ Tiempo aproximado</div>' : '';
  
  return `
    <div class="timezone-card ${fallback ? 'fallback' : ''}">
      <div class="timezone-header">
        <span class="flag">${flag}</span>
        <h3>${name}</h3>
      </div>
      <div class="timezone-content">
        <div class="time">${time}</div>
        <div class="date">${date}</div>
        <div class="offset">UTC ${utc_offset}</div>
        ${fallbackWarning}
      </div>
    </div>
  `;
}

/**
 * Crea una tarjeta de carga/loading
 * @param {Object} timezoneInfo - Información básica de la zona horaria
 * @returns {string} - HTML de la tarjeta de carga
 */
export function createLoadingCard(timezoneInfo) {
  const { name, flag } = timezoneInfo;
  
  return `
    <div class="timezone-card loading">
      <div class="timezone-header">
        <span class="flag">${flag}</span>
        <h3>${name}</h3>
      </div>
      <div class="timezone-content">
        <div class="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    </div>
  `;
}

/**
 * Renderiza todas las tarjetas de zonas horarias en el contenedor
 * @param {Array} timezonesData - Array con datos de todas las zonas horarias
 * @param {HTMLElement} container - Elemento contenedor donde renderizar
 */
export function renderTimezones(timezonesData, container) {
  const cardsHTML = timezonesData
    .map(timezone => createTimezoneCard(timezone))
    .join('');
    
  container.innerHTML = cardsHTML;
}