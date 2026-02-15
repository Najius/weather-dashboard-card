import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

interface WeatherDashboardConfig {
  type: string;
  entity?: string;
  weather_entity?: string;
  sun_entity?: string;
  air_quality_entity?: string;
  pollen_entities?: {
    herbe?: string[];
    arbres?: string[];
    herbacees?: string[];
  };
  visibility_entity?: string;
  humidity_entity?: string;
  pressure_entity?: string;
  name?: string;
  show_pollen?: boolean;
  show_air_quality?: boolean;
}

interface HomeAssistant {
  states: any;
  callService: (domain: string, service: string, data?: any) => Promise<void>;
}

@customElement('weather-dashboard-card')
export class WeatherDashboardCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: WeatherDashboardConfig;

  static getStubConfig(): WeatherDashboardConfig {
    return {
      type: 'custom:weather-dashboard-card',
      name: 'Bordeaux',
      show_pollen: true,
      show_air_quality: true,
    };
  }

  public setConfig(config: WeatherDashboardConfig): void {
    if (!config) {
      throw new Error('Invalid configuration');
    }
    this.config = config;
  }

  protected render() {
    if (!this.config || !this.hass) {
      return html``;
    }

    const location = this.config.name || 'Weather';
    const sunEntity = this.config.sun_entity ? this.hass.states[this.config.sun_entity] : null;
    const sunrise = sunEntity?.attributes?.next_rising
      ? new Date(sunEntity.attributes.next_rising).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : '08:01';
    const sunset = sunEntity?.attributes?.next_setting
      ? new Date(sunEntity.attributes.next_setting).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : '18:30';

    const airQuality = this.config.air_quality_entity
      ? this.hass.states[this.config.air_quality_entity]?.state || 'Bon'
      : 'Bon';

    const visibility = this.config.visibility_entity
      ? this.hass.states[this.config.visibility_entity]?.state || '9.7'
      : '9.7';

    const humidity = this.config.humidity_entity
      ? this.hass.states[this.config.humidity_entity]?.state || '93.0'
      : '93.0';

    const pressure = this.config.pressure_entity
      ? this.hass.states[this.config.pressure_entity]?.state || '1016'
      : '1016';

    return html`
      <div class="weather-dashboard">
        <div class="header">
          <ha-icon icon="mdi:arrow-left" class="back-icon"></ha-icon>
          <h1 class="location">${location}</h1>
        </div>

        <div class="grid">
          <!-- Sun Card -->
          <div class="sun-card">
            <div class="sun-time">
              <ha-icon icon="mdi:weather-sunset-up"></ha-icon>
              <span>${sunrise}</span>
            </div>
            <div class="sun-time">
              <ha-icon icon="mdi:weather-sunset-down"></ha-icon>
              <span>${sunset}</span>
            </div>
          </div>

          <!-- Air Quality Badge -->
          <div class="air-badge">
            <div class="dots">
              <span class="dot green"></span>
              <span class="dot brown"></span>
              <span class="dot brown"></span>
            </div>
            <span class="badge-text">Faible</span>
          </div>

          <!-- Air Quality Bar -->
          <div class="air-quality-bar">
            <div class="bar-header">
              <ha-icon icon="mdi:air-filter"></ha-icon>
              <span>Qualité de l'air</span>
            </div>
            <div class="gradient-container">
              <div class="gradient"></div>
              <div class="marker"></div>
            </div>
            <div class="quality-level">${airQuality}</div>
          </div>

          <!-- Visibility -->
          <div class="visibility-card">
            <div class="visibility-icon">
              <ha-icon icon="mdi:eye"></ha-icon>
            </div>
            <div class="visibility-label">Visibilité</div>
            <div class="visibility-value">${visibility} km</div>
          </div>

          <!-- Humidity -->
          <div class="humidity-card">
            <div class="humidity-header">
              <ha-icon icon="mdi:water-percent"></ha-icon>
              <span>Humidité</span>
            </div>
            <div class="humidity-value">${humidity} %</div>
            <div class="dew-point">
              <div class="dew-icon">
                <ha-icon icon="mdi:water"></ha-icon>
              </div>
              <span>Point de rosée</span>
            </div>
          </div>

          <!-- Pressure -->
          <div class="pressure-card">
            <div class="pressure-header">
              <ha-icon icon="mdi:gauge"></ha-icon>
              <span>Pression</span>
            </div>
            <div class="pressure-gauge">
              <svg viewBox="0 0 200 200" class="gauge-svg">
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  stroke-width="16"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="#8ab4f8"
                  stroke-width="16"
                  stroke-dasharray="440"
                  stroke-dashoffset="110"
                  stroke-linecap="round"
                  transform="rotate(-90 100 100)"
                />
              </svg>
              <div class="pressure-value">
                <div class="value">${pressure}</div>
                <div class="unit">hPa</div>
              </div>
            </div>
          </div>

          <!-- Pollen -->
          ${this.config.show_pollen
            ? html`
                <div class="pollen-card">
                  <div class="pollen-header">
                    <ha-icon icon="mdi:flower-pollen"></ha-icon>
                    <span>Pollen</span>
                  </div>
                  <div class="pollen-grid">
                    <div class="pollen-item">
                      <ha-icon icon="mdi:grass"></ha-icon>
                      <div class="pollen-pill">
                        <div class="pill-fill green"></div>
                        <div class="pollen-level">1/4</div>
                      </div>
                      <div class="pollen-label">Herbe</div>
                      <div class="pollen-status">Faible</div>
                    </div>
                    <div class="pollen-item">
                      <ha-icon icon="mdi:tree"></ha-icon>
                      <div class="pollen-pill">
                        <div class="pill-fill yellow"></div>
                        <div class="pollen-level">2/4</div>
                      </div>
                      <div class="pollen-label">Arbres</div>
                      <div class="pollen-status">Modéré</div>
                    </div>
                    <div class="pollen-item">
                      <ha-icon icon="mdi:flower"></ha-icon>
                      <div class="pollen-pill">
                        <div class="pill-fill gray"></div>
                        <div class="pollen-level">0/4</div>
                      </div>
                      <div class="pollen-label">Herbacées</div>
                      <div class="pollen-status">Aucun</div>
                    </div>
                  </div>
                </div>
              `
            : ''}
        </div>

        <div class="footer">Google Météo</div>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      .weather-dashboard {
        background: linear-gradient(180deg, #1a3a52 0%, #0d2538 50%, #061829 100%);
        border-radius: 28px;
        padding: 28px;
        color: #e8eaed;
        font-family: 'Google Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 24px;
      }

      .back-icon {
        --mdi-icon-size: 28px;
        cursor: pointer;
        opacity: 0.9;
        color: #e8eaed;
      }

      .location {
        font-size: 34px;
        font-weight: 400;
        margin: 0;
        letter-spacing: -0.5px;
        color: #e8eaed;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      /* Sun Card */
      .sun-card {
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 20px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .sun-time {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 17px;
        font-weight: 400;
        color: #e8eaed;
      }

      .sun-time ha-icon {
        --mdi-icon-size: 22px;
        opacity: 0.8;
        color: #8ab4f8;
      }

      /* Air Quality Badge */
      .air-badge {
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 100px;
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .dots {
        display: flex;
        gap: 8px;
      }

      .dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
      }

      .dot.green {
        background: #34a853;
        box-shadow: 0 0 10px rgba(52, 168, 83, 0.6);
      }

      .dot.brown {
        background: rgba(255, 255, 255, 0.3);
      }

      .badge-text {
        font-size: 13px;
        font-weight: 400;
        color: #e8eaed;
      }

      /* Air Quality Bar */
      .air-quality-bar {
        grid-column: span 2;
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 20px;
        padding: 20px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .bar-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        margin-bottom: 14px;
        color: #e8eaed;
        font-weight: 400;
        opacity: 0.9;
      }

      .bar-header ha-icon {
        --mdi-icon-size: 18px;
        opacity: 0.8;
      }

      .gradient-container {
        position: relative;
        height: 6px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        overflow: visible;
        margin-bottom: 12px;
      }

      .gradient {
        height: 100%;
        width: 100%;
        background: linear-gradient(90deg, #34a853 0%, #fbbc04 25%, #ff9800 50%, #f44336 75%, #9c27b0 100%);
        border-radius: 6px;
        box-shadow: 0 2px 10px rgba(52, 168, 83, 0.4);
      }

      .marker {
        position: absolute;
        left: 20%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 14px;
        height: 14px;
        background: white;
        border: 2px solid rgba(0, 0, 0, 0.3);
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
      }

      .quality-level {
        font-size: 15px;
        font-weight: 400;
        color: #e8eaed;
      }

      /* Visibility */
      .visibility-card {
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 50%;
        aspect-ratio: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .visibility-icon ha-icon {
        --mdi-icon-size: 26px;
        margin-bottom: 10px;
        opacity: 0.9;
        color: #8ab4f8;
      }

      .visibility-label {
        font-size: 12px;
        color: #e8eaed;
        margin-bottom: 6px;
        font-weight: 400;
        opacity: 0.8;
      }

      .visibility-value {
        font-size: 28px;
        font-weight: 400;
        letter-spacing: -0.5px;
        color: #e8eaed;
      }

      /* Humidity */
      .humidity-card {
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 20px;
        padding: 20px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .humidity-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        margin-bottom: 14px;
        color: #e8eaed;
        font-weight: 400;
        opacity: 0.9;
      }

      .humidity-header ha-icon {
        --mdi-icon-size: 16px;
        opacity: 0.8;
      }

      .humidity-value {
        font-size: 44px;
        font-weight: 300;
        letter-spacing: -1.5px;
        margin-bottom: 14px;
        color: #e8eaed;
      }

      .dew-point {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: #e8eaed;
        opacity: 0.8;
      }

      .dew-icon {
        background: rgba(251, 188, 4, 0.9);
        border-radius: 50%;
        width: 26px;
        height: 26px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(251, 188, 4, 0.4);
      }

      .dew-icon ha-icon {
        --mdi-icon-size: 14px;
        color: white;
      }

      /* Pressure */
      .pressure-card {
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 50%;
        aspect-ratio: 1;
        padding: 18px;
        position: relative;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .pressure-header {
        position: absolute;
        top: 18px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #e8eaed;
        z-index: 10;
        font-weight: 400;
        opacity: 0.9;
      }

      .pressure-header ha-icon {
        --mdi-icon-size: 14px;
        opacity: 0.8;
      }

      .pressure-gauge {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .gauge-svg {
        position: absolute;
        width: 100%;
        height: 100%;
      }

      .pressure-value {
        position: relative;
        z-index: 5;
        text-align: center;
      }

      .pressure-value .value {
        font-size: 36px;
        font-weight: 300;
        letter-spacing: -0.5px;
        line-height: 1;
        color: #e8eaed;
      }

      .pressure-value .unit {
        font-size: 12px;
        color: #e8eaed;
        opacity: 0.7;
        margin-top: 6px;
      }

      /* Pollen */
      .pollen-card {
        grid-column: span 2;
        background: rgba(30, 45, 60, 0.6);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 24px;
        padding: 24px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .pollen-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        margin-bottom: 20px;
        font-weight: 400;
        color: #e8eaed;
        opacity: 0.9;
      }

      .pollen-header ha-icon {
        --mdi-icon-size: 18px;
        opacity: 0.8;
      }

      .pollen-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }

      .pollen-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .pollen-item ha-icon {
        --mdi-icon-size: 20px;
        margin-bottom: 6px;
        opacity: 0.8;
        color: #8ab4f8;
      }

      .pollen-pill {
        width: 70px;
        height: 70px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 50%;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .pill-fill {
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        border: 4px solid transparent;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        box-sizing: border-box;
      }

      .pill-fill.green {
        border-color: #34a853;
        box-shadow: 0 0 12px rgba(52, 168, 83, 0.4);
      }

      .pill-fill.yellow {
        border-color: #fbbc04;
        box-shadow: 0 0 12px rgba(251, 188, 4, 0.4);
      }

      .pill-fill.gray {
        border-color: rgba(255, 255, 255, 0.2);
      }

      .pollen-pill .pollen-level {
        position: relative;
        z-index: 1;
        font-size: 15px;
        font-weight: 400;
        color: #e8eaed;
      }

      .pollen-item > .pollen-level {
        display: none;
      }

      .pollen-label {
        font-size: 12px;
        font-weight: 400;
        color: #e8eaed;
        opacity: 0.8;
      }

      .pollen-status {
        font-size: 11px;
        color: #e8eaed;
        opacity: 0.7;
      }

      .footer {
        text-align: center;
        font-size: 13px;
        color: #e8eaed;
        margin-top: 20px;
        text-decoration: underline;
        letter-spacing: 0.2px;
        opacity: 0.7;
      }

      @media (max-width: 600px) {
        .grid {
          grid-template-columns: 1fr;
        }

        .air-quality-bar,
        .pollen-card {
          grid-column: span 1;
        }
      }
    `;
  }

  getCardSize(): number {
    return 6;
  }
}

// Register the card
(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: 'weather-dashboard-card',
  name: 'Weather Dashboard Card',
  description: 'A beautiful weather and pollen dashboard card',
  preview: true,
});

console.info(
  `%c WEATHER-DASHBOARD-CARD %c v4.0.0 `,
  'color: white; background: #1a3a52; font-weight: 700;',
  'color: #1a3a52; background: white; font-weight: 700;'
);
