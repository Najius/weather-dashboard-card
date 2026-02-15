import { LitElement, html, css, PropertyValues } from 'lit';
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
  // Add other HA properties as needed
}

@customElement('weather-dashboard-card')
export class WeatherDashboardCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: WeatherDashboardConfig;
  @state() private activePollenTab: 'herbe' | 'arbres' | 'herbacees' = 'herbe';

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

    return html`
      <ha-card>
        <div class="card-content">
          <div class="header">
            <ha-icon icon="mdi:arrow-left" class="back-icon"></ha-icon>
            <h1 class="location">${location}</h1>
          </div>

          <div class="dashboard-grid">
            ${this.renderSunCard()}
            ${this.renderAirQualityIndicator()}
            ${this.config.show_air_quality ? this.renderAirQualityCard() : ''}
            ${this.renderVisibilityCard()}
            ${this.renderHumidityCard()}
            ${this.renderPressureCard()}
            ${this.config.show_pollen ? this.renderPollenCard() : ''}
          </div>

          <div class="footer">Google Météo</div>
        </div>
      </ha-card>
    `;
  }

  private renderSunCard() {
    const sunEntity = this.config.sun_entity
      ? this.hass.states[this.config.sun_entity]
      : null;

    const sunrise = sunEntity?.attributes?.next_rising
      ? new Date(sunEntity.attributes.next_rising).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : '08:03';

    const sunset = sunEntity?.attributes?.next_setting
      ? new Date(sunEntity.attributes.next_setting).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      : '18:30';

    return html`
      <div class="card sun-card">
        <div class="sun-time">
          <ha-icon icon="mdi:weather-sunset-up"></ha-icon>
          <span>${sunrise}</span>
        </div>
        <div class="sun-time">
          <ha-icon icon="mdi:weather-sunset-down"></ha-icon>
          <span>${sunset}</span>
        </div>
      </div>
    `;
  }

  private renderAirQualityIndicator() {
    return html`
      <div class="card air-indicator">
        <div class="air-level-badge">
          <div class="indicator-dots">
            <span class="dot green"></span>
            <span class="dot brown"></span>
            <span class="dot brown"></span>
          </div>
          <span class="level-text">Faible</span>
        </div>
      </div>
    `;
  }

  private renderAirQualityCard() {
    const airQualityEntity = this.config.air_quality_entity
      ? this.hass.states[this.config.air_quality_entity]
      : null;

    const aqi = airQualityEntity?.state || '25';
    const level = this.getAirQualityLevel(parseInt(aqi));

    return html`
      <div class="card air-quality-card">
        <div class="card-header">
          <ha-icon icon="mdi:air-filter"></ha-icon>
          <span>Qualité de l'air</span>
        </div>
        <div class="air-quality-bar">
          <div class="gradient-bar"></div>
        </div>
        <div class="air-quality-level">${level}</div>
      </div>
    `;
  }

  private renderVisibilityCard() {
    const visibilityEntity = this.config.visibility_entity
      ? this.hass.states[this.config.visibility_entity]
      : null;

    const visibility = visibilityEntity?.state || '9.7';

    return html`
      <div class="card visibility-card">
        <div class="card-header">
          <ha-icon icon="mdi:eye"></ha-icon>
          <span>Visibilité</span>
        </div>
        <div class="visibility-value">${visibility} km</div>
      </div>
    `;
  }

  private renderHumidityCard() {
    const humidityEntity = this.config.humidity_entity
      ? this.hass.states[this.config.humidity_entity]
      : null;

    const humidity = humidityEntity?.state || '93';

    return html`
      <div class="card humidity-card">
        <div class="card-header">
          <ha-icon icon="mdi:water-percent"></ha-icon>
          <span>Humidité</span>
        </div>
        <div class="humidity-value">${humidity} %</div>
        <div class="dew-point">
          <ha-icon icon="mdi:water" class="dew-icon"></ha-icon>
          <span>Point de rosée</span>
        </div>
      </div>
    `;
  }

  private renderPressureCard() {
    const pressureEntity = this.config.pressure_entity
      ? this.hass.states[this.config.pressure_entity]
      : null;

    const pressure = pressureEntity?.state || '1016';

    return html`
      <div class="card pressure-card">
        <div class="card-header">
          <ha-icon icon="mdi:gauge"></ha-icon>
          <span>Pression</span>
        </div>
        <div class="pressure-gauge">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="80" fill="none" stroke="#3e3e3e" stroke-width="20"/>
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#d4c4a8"
              stroke-width="20"
              stroke-dasharray="376.99"
              stroke-dashoffset="94.25"
              stroke-linecap="round"
              transform="rotate(-90 100 100)"
            />
          </svg>
          <div class="pressure-value">
            <span class="value">${pressure}</span>
            <span class="unit">hPa</span>
          </div>
        </div>
      </div>
    `;
  }

  private renderPollenCard() {
    return html`
      <div class="card pollen-card">
        <div class="card-header">
          <ha-icon icon="mdi:flower-pollen"></ha-icon>
          <span>Pollen</span>
        </div>
        <div class="pollen-summary">
          ${this.renderPollenPill('Herbe', '1/4', 'Faible', 'green')}
          ${this.renderPollenPill('Arbres', '2/4', 'Modéré', 'yellow')}
          ${this.renderPollenPill('Herbacées', '0/4', 'Aucun', 'gray')}
        </div>
      </div>
    `;
  }

  private renderPollenPill(type: string, level: string, label: string, color: string) {
    return html`
      <div class="pollen-pill">
        <ha-icon icon="mdi:${this.getPollenIcon(type)}"></ha-icon>
        <div class="pollen-info">
          <div class="pollen-type">${type}</div>
          <div class="pollen-progress">
            <div class="progress-bar ${color}"></div>
          </div>
          <div class="pollen-level">${level}</div>
          <div class="pollen-label">${label}</div>
        </div>
      </div>
    `;
  }

  private getPollenIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'herbe':
        return 'grass';
      case 'arbres':
        return 'tree';
      case 'herbacées':
        return 'flower';
      default:
        return 'flower-pollen';
    }
  }

  private getAirQualityLevel(aqi: number): string {
    if (aqi <= 50) return 'Bon';
    if (aqi <= 100) return 'Moyen';
    if (aqi <= 150) return 'Mauvais';
    return 'Très mauvais';
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      ha-card {
        background: linear-gradient(180deg, #4a6fa5 0%, #2d4a7c 100%);
        color: white;
        border-radius: 20px;
        padding: 20px;
        overflow: visible;
      }

      .card-content {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .header {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .back-icon {
        --mdi-icon-size: 24px;
        cursor: pointer;
      }

      .location {
        font-size: 28px;
        font-weight: 500;
        margin: 0;
      }

      .dashboard-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }

      .card {
        background: rgba(30, 30, 30, 0.9);
        border-radius: 20px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        backdrop-filter: blur(10px);
      }

      .card-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        opacity: 0.9;
      }

      .card-header ha-icon {
        --mdi-icon-size: 20px;
      }

      .sun-card {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .sun-time {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 18px;
        font-weight: 500;
      }

      .sun-time ha-icon {
        --mdi-icon-size: 24px;
      }

      .air-indicator {
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(40, 30, 20, 0.9);
        border-radius: 30px 30px 80px 80px;
        padding: 20px;
      }

      .air-level-badge {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }

      .indicator-dots {
        display: flex;
        gap: 8px;
      }

      .dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
      }

      .dot.green {
        background: #4ade80;
      }

      .dot.brown {
        background: #78563d;
      }

      .level-text {
        font-size: 14px;
        font-weight: 500;
      }

      .air-quality-card {
        grid-column: span 2;
      }

      .air-quality-bar {
        width: 100%;
        height: 8px;
        background: #2a2a2a;
        border-radius: 4px;
        overflow: hidden;
        position: relative;
      }

      .gradient-bar {
        height: 100%;
        width: 30%;
        background: linear-gradient(90deg, #4ade80, #fbbf24, #ef4444, #9333ea);
        border-radius: 4px;
      }

      .air-quality-level {
        font-size: 16px;
        font-weight: 500;
      }

      .visibility-card {
        background: rgba(80, 60, 40, 0.9);
        border-radius: 50%;
        aspect-ratio: 1;
        justify-content: center;
        align-items: center;
      }

      .visibility-value {
        font-size: 32px;
        font-weight: 600;
        text-align: center;
      }

      .humidity-card {
        background: rgba(60, 45, 35, 0.9);
      }

      .humidity-value {
        font-size: 48px;
        font-weight: 700;
      }

      .dew-point {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        opacity: 0.8;
        margin-top: 8px;
      }

      .dew-icon {
        --mdi-icon-size: 24px;
        background: #fbbf24;
        border-radius: 50%;
        padding: 4px;
      }

      .pressure-card {
        background: rgba(30, 30, 30, 0.9);
        border-radius: 50%;
        aspect-ratio: 1;
        position: relative;
        justify-content: center;
        align-items: center;
      }

      .pressure-gauge {
        position: relative;
        width: 100%;
        aspect-ratio: 1;
      }

      .pressure-gauge svg {
        width: 100%;
        height: 100%;
      }

      .pressure-value {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        display: flex;
        flex-direction: column;
      }

      .pressure-value .value {
        font-size: 32px;
        font-weight: 700;
      }

      .pressure-value .unit {
        font-size: 14px;
        opacity: 0.7;
      }

      .pollen-card {
        grid-column: span 2;
        background: rgba(30, 30, 30, 0.9);
        border-radius: 40px;
        padding: 20px;
      }

      .pollen-summary {
        display: flex;
        justify-content: space-around;
        gap: 16px;
        margin-top: 12px;
      }

      .pollen-pill {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        flex: 1;
      }

      .pollen-pill ha-icon {
        --mdi-icon-size: 32px;
      }

      .pollen-info {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 100%;
      }

      .pollen-type {
        font-size: 12px;
        opacity: 0.8;
      }

      .pollen-progress {
        width: 60px;
        height: 100px;
        background: rgba(60, 60, 60, 0.5);
        border-radius: 30px;
        position: relative;
        overflow: hidden;
      }

      .progress-bar {
        position: absolute;
        bottom: 0;
        width: 100%;
        border-radius: 30px;
        transition: height 0.3s ease;
      }

      .progress-bar.green {
        background: #4ade80;
        height: 25%;
      }

      .progress-bar.yellow {
        background: #fbbf24;
        height: 50%;
      }

      .progress-bar.gray {
        background: #6b7280;
        height: 0%;
      }

      .pollen-level {
        font-size: 14px;
        font-weight: 600;
      }

      .pollen-label {
        font-size: 12px;
        opacity: 0.7;
      }

      .footer {
        text-align: center;
        font-size: 14px;
        opacity: 0.7;
        margin-top: 8px;
        text-decoration: underline;
      }

      @media (max-width: 600px) {
        .dashboard-grid {
          grid-template-columns: 1fr;
        }

        .air-quality-card,
        .pollen-card {
          grid-column: span 1;
        }
      }
    `;
  }

  getCardSize(): number {
    return 5;
  }
}

// Register the card with Home Assistant
(window as any).customCards = (window as any).customCards || [];
(window as any).customCards.push({
  type: 'weather-dashboard-card',
  name: 'Weather Dashboard Card',
  description: 'A beautiful weather and pollen dashboard card',
});

console.info(
  `%c WEATHER-DASHBOARD-CARD %c v1.0.0 `,
  'color: white; background: #4a6fa5; font-weight: 700;',
  'color: #4a6fa5; background: white; font-weight: 700;'
);
