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
                  stroke="rgba(100, 100, 100, 0.3)"
                  stroke-width="25"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke="#d4c4a8"
                  stroke-width="25"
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
                        <div class="pill-fill green" style="height: 25%"></div>
                      </div>
                      <div class="pollen-level">1/4</div>
                      <div class="pollen-label">Herbe</div>
                      <div class="pollen-status">Faible</div>
                    </div>
                    <div class="pollen-item">
                      <ha-icon icon="mdi:tree"></ha-icon>
                      <div class="pollen-pill">
                        <div class="pill-fill yellow" style="height: 50%"></div>
                      </div>
                      <div class="pollen-level">2/4</div>
                      <div class="pollen-label">Arbres</div>
                      <div class="pollen-status">Modéré</div>
                    </div>
                    <div class="pollen-item">
                      <ha-icon icon="mdi:flower"></ha-icon>
                      <div class="pollen-pill">
                        <div class="pill-fill gray" style="height: 0%"></div>
                      </div>
                      <div class="pollen-level">0/4</div>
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
        background: linear-gradient(180deg, #5c7eb3 0%, #3d5a8c 50%, #2d4570 100%);
        border-radius: 24px;
        padding: 24px;
        color: white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      }

      .header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
      }

      .back-icon {
        --mdi-icon-size: 28px;
        cursor: pointer;
      }

      .location {
        font-size: 32px;
        font-weight: 600;
        margin: 0;
        letter-spacing: -0.5px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 14px;
      }

      /* Sun Card */
      .sun-card {
        background: rgba(0, 0, 0, 0.35);
        border-radius: 24px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        backdrop-filter: blur(20px);
      }

      .sun-time {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 20px;
        font-weight: 600;
      }

      .sun-time ha-icon {
        --mdi-icon-size: 26px;
      }

      /* Air Quality Badge */
      .air-badge {
        background: rgba(40, 30, 25, 0.9);
        border-radius: 32px 32px 100px 100px;
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        backdrop-filter: blur(20px);
      }

      .dots {
        display: flex;
        gap: 10px;
      }

      .dot {
        width: 20px;
        height: 20px;
        border-radius: 50%;
      }

      .dot.green {
        background: #4ade80;
        box-shadow: 0 0 10px rgba(74, 222, 128, 0.5);
      }

      .dot.brown {
        background: #6b5444;
      }

      .badge-text {
        font-size: 15px;
        font-weight: 600;
        opacity: 0.95;
      }

      /* Air Quality Bar */
      .air-quality-bar {
        grid-column: span 2;
        background: rgba(0, 0, 0, 0.35);
        border-radius: 24px;
        padding: 20px;
        backdrop-filter: blur(20px);
      }

      .bar-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 15px;
        margin-bottom: 14px;
        opacity: 0.9;
      }

      .bar-header ha-icon {
        --mdi-icon-size: 22px;
      }

      .gradient-container {
        position: relative;
        height: 10px;
        background: rgba(60, 60, 60, 0.4);
        border-radius: 10px;
        overflow: visible;
        margin-bottom: 12px;
      }

      .gradient {
        height: 100%;
        width: 100%;
        background: linear-gradient(90deg, #4ade80 0%, #fbbf24 33%, #f87171 66%, #c084fc 100%);
        border-radius: 10px;
      }

      .marker {
        position: absolute;
        left: 20%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: 18px;
        height: 18px;
        background: white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      }

      .quality-level {
        font-size: 18px;
        font-weight: 600;
      }

      /* Visibility */
      .visibility-card {
        background: linear-gradient(135deg, #6b5444 0%, #4a3a2d 100%);
        border-radius: 50%;
        aspect-ratio: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-shadow: inset 0 2px 20px rgba(0, 0, 0, 0.3);
      }

      .visibility-icon ha-icon {
        --mdi-icon-size: 32px;
        margin-bottom: 8px;
      }

      .visibility-label {
        font-size: 14px;
        opacity: 0.85;
        margin-bottom: 4px;
      }

      .visibility-value {
        font-size: 36px;
        font-weight: 700;
        letter-spacing: -1px;
      }

      /* Humidity */
      .humidity-card {
        background: linear-gradient(135deg, #5a4a3d 0%, #3d2f25 100%);
        border-radius: 24px;
        padding: 20px;
        backdrop-filter: blur(20px);
        box-shadow: inset 0 2px 20px rgba(0, 0, 0, 0.2);
      }

      .humidity-header {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
        margin-bottom: 12px;
        opacity: 0.9;
      }

      .humidity-header ha-icon {
        --mdi-icon-size: 20px;
      }

      .humidity-value {
        font-size: 52px;
        font-weight: 700;
        letter-spacing: -2px;
        margin-bottom: 12px;
      }

      .dew-point {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 14px;
        opacity: 0.85;
      }

      .dew-icon {
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
        border-radius: 50%;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(251, 191, 36, 0.4);
      }

      .dew-icon ha-icon {
        --mdi-icon-size: 18px;
      }

      /* Pressure */
      .pressure-card {
        background: linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%);
        border-radius: 50%;
        aspect-ratio: 1;
        padding: 16px;
        position: relative;
        box-shadow: inset 0 2px 20px rgba(0, 0, 0, 0.5);
      }

      .pressure-header {
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        opacity: 0.85;
        z-index: 10;
      }

      .pressure-header ha-icon {
        --mdi-icon-size: 18px;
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
        font-size: 42px;
        font-weight: 700;
        letter-spacing: -1px;
        line-height: 1;
      }

      .pressure-value .unit {
        font-size: 14px;
        opacity: 0.7;
        margin-top: 4px;
      }

      /* Pollen */
      .pollen-card {
        grid-column: span 2;
        background: rgba(0, 0, 0, 0.35);
        border-radius: 32px;
        padding: 24px;
        backdrop-filter: blur(20px);
      }

      .pollen-header {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 16px;
        margin-bottom: 20px;
        font-weight: 600;
      }

      .pollen-header ha-icon {
        --mdi-icon-size: 24px;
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
        --mdi-icon-size: 28px;
        margin-bottom: 4px;
      }

      .pollen-pill {
        width: 70px;
        height: 120px;
        background: rgba(80, 80, 80, 0.4);
        border-radius: 50px;
        position: relative;
        overflow: hidden;
        box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.3);
      }

      .pill-fill {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        border-radius: 50px;
        transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .pill-fill.green {
        background: linear-gradient(180deg, #4ade80 0%, #22c55e 100%);
        box-shadow: 0 -2px 15px rgba(74, 222, 128, 0.5);
      }

      .pill-fill.yellow {
        background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%);
        box-shadow: 0 -2px 15px rgba(251, 191, 36, 0.5);
      }

      .pill-fill.gray {
        background: linear-gradient(180deg, #9ca3af 0%, #6b7280 100%);
      }

      .pollen-level {
        font-size: 15px;
        font-weight: 700;
      }

      .pollen-label {
        font-size: 13px;
        font-weight: 600;
        opacity: 0.9;
      }

      .pollen-status {
        font-size: 12px;
        opacity: 0.7;
      }

      .footer {
        text-align: center;
        font-size: 15px;
        opacity: 0.8;
        margin-top: 20px;
        text-decoration: underline;
        letter-spacing: 0.3px;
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
  `%c WEATHER-DASHBOARD-CARD %c v2.0.0 `,
  'color: white; background: #5c7eb3; font-weight: 700;',
  'color: #5c7eb3; background: white; font-weight: 700;'
);
