import './style.css'
import { getAllTimezonesData, TIMEZONES } from './services/worldTimeApi.js'
import { renderTimezones, createLoadingCard } from './components/TimezoneCard.js'

// Configuración de la aplicación
let refreshInterval;
const REFRESH_RATE = 30000; // 30 segundos

// Función principal de la aplicación
async function initApp() {
  const app = document.querySelector('#app');
  
  // Estructura inicial de la aplicación
  app.innerHTML = `
    <div class="app-container">
      <header class="app-header">
        <h1>🌍 Zonas Horarias Mundiales</h1>
        <p>Hora actual en diferentes ciudades del mundo</p>
        <button id="refresh-btn" class="refresh-btn">🔄 Actualizar</button>
      </header>
      <main class="timezones-container" id="timezones-container">
        ${TIMEZONES.map(tz => createLoadingCard(tz)).join('')}
      </main>
      <footer class="app-footer">
        <p>Datos proporcionados por <a href="https://worldtimeapi.org" target="_blank">WorldTimeAPI</a></p>
        <p>Actualización automática cada 30 segundos</p>
      </footer>
    </div>
  `;
  
  // Obtener referencias a elementos
  const container = document.getElementById('timezones-container');
  const refreshBtn = document.getElementById('refresh-btn');
  
  // Función para cargar y mostrar datos
  async function loadTimezones() {
    try {
      refreshBtn.disabled = true;
      refreshBtn.textContent = '🔄 Cargando...';
      
      const timezonesData = await getAllTimezonesData();
      renderTimezones(timezonesData, container);
      
      console.log('Datos de zonas horarias cargados:', timezonesData);
    } catch (error) {
      console.error('Error cargando zonas horarias:', error);
      container.innerHTML = `
        <div class="error-message">
          <h3>❌ Error al cargar las zonas horarias</h3>
          <p>Por favor, verifica tu conexión a internet e inténtalo de nuevo.</p>
        </div>
      `;
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.textContent = '🔄 Actualizar';
    }
  }
  
  // Función para configurar la actualización automática
  function setupAutoRefresh() {
    // Limpiar intervalo anterior si existe
    if (refreshInterval) {
      clearInterval(refreshInterval);
    }
    
    // Configurar nuevo intervalo
    refreshInterval = setInterval(loadTimezones, REFRESH_RATE);
  }
  
  // Event listeners
  refreshBtn.addEventListener('click', () => {
    loadTimezones();
    setupAutoRefresh(); // Reiniciar el timer
  });
  
  // Carga inicial
  await loadTimezones();
  setupAutoRefresh();
}

// Función para limpiar recursos cuando sea necesario
function cleanup() {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initApp);

// Limpiar cuando la página se descarga
window.addEventListener('beforeunload', cleanup);

// Exportar funciones para posible uso externo
export { initApp, cleanup };
