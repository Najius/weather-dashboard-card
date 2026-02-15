import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

interface PollenDashboardConfig {
  type: string;
  title?: string;
  location?: string;
  pollen_types?: {
    gramine?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
    aulne?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
    bouleau?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
    olivier?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
    ambroisie?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
    armoise?: {
      concentration_today?: string;
      concentration_tomorrow?: string;
      level_today?: string;
      level_tomorrow?: string;
    };
  };
}

interface HomeAssistant {
  states: any;
  callService: (domain: string, service: string, data?: any) => Promise<void>;
}

@customElement('pollen-dashboard-card')
export class PollenDashboardCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: PollenDashboardConfig;

  static getStubConfig(): PollenDashboardConfig {
    return {
      type: 'custom:pollen-dashboard-card',
      title: 'Pollen',
      location: 'Bordeaux',
    };
  }

  public setConfig(config: PollenDashboardConfig): void {
    if (!config) {
      throw new Error('Invalid configuration');
    }
    this.config = config;
  }

  private getPollenData(type: string) {
    const concentrationToday = this.hass?.states[`sensor.concentration_${type}_bordeaux`]?.state || '0';
    const concentrationTomorrow = this.hass?.states[`sensor.concentration_${type}_bordeaux_j_1`]?.state || '0';
    const levelToday = parseInt(this.hass?.states[`sensor.niveau_${type}_bordeaux`]?.state || '1');
    const levelTomorrow = parseInt(this.hass?.states[`sensor.niveau_${type}_bordeaux_j_1`]?.state || '1');

    return {
      concentrationToday: parseFloat(concentrationToday).toFixed(1),
      concentrationTomorrow: parseFloat(concentrationTomorrow).toFixed(1),
      levelToday,
      levelTomorrow,
    };
  }

  private getLevelColor(level: number): string {
    if (level <= 1) return '#34a853';
    if (level === 2) return '#fbbc04';
    if (level === 3) return '#ff9800';
    return '#f44336';
  }

  private getLevelLabel(level: number): string {
    if (level <= 1) return 'Faible';
    if (level === 2) return 'Modéré';
    if (level === 3) return 'Élevé';
    return 'Très élevé';
  }

  private renderPollenItem(
    icon: string,
    name: string,
    data: { concentrationToday: string; concentrationTomorrow: string; levelToday: number; levelTomorrow: number }
  ) {
    const colorToday = this.getLevelColor(data.levelToday);
    const colorTomorrow = this.getLevelColor(data.levelTomorrow);
    const labelToday = this.getLevelLabel(data.levelToday);
    const percentToday = (data.levelToday / 4) * 100;
    const percentTomorrow = (data.levelTomorrow / 4) * 100;
    const circumference = 2 * Math.PI * 40;
    const offsetToday = circumference - (percentToday / 100) * circumference;
    const offsetTomorrow = circumference - (percentTomorrow / 100) * circumference;

    return html`
      <div class="pollen-item">
        <div class="pollen-header">
          <ha-icon icon="${icon}"></ha-icon>
          <span class="pollen-name">${name}</span>
        </div>

        <div class="pollen-comparison">
          <!-- Today -->
          <div class="pollen-day">
            <div class="day-label">Aujourd'hui</div>
            <svg class="pollen-ring" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="rgba(255, 255, 255, 0.1)"
                stroke-width="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="${colorToday}"
                stroke-width="8"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${offsetToday}"
                stroke-linecap="round"
                transform="rotate(-90 50 50)"
                class="pollen-progress"
              />
              <text x="50" y="50" text-anchor="middle" dy=".3em" class="level-text">${data.levelToday}/4</text>
            </svg>
            <div class="concentration">${data.concentrationToday} μg/m³</div>
            <div class="level-label" style="color: ${colorToday}">${labelToday}</div>
          </div>

          <!-- Tomorrow -->
          <div class="pollen-day">
            <div class="day-label">Demain</div>
            <svg class="pollen-ring" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="rgba(255, 255, 255, 0.1)"
                stroke-width="8"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="${colorTomorrow}"
                stroke-width="8"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${offsetTomorrow}"
                stroke-linecap="round"
                transform="rotate(-90 50 50)"
                class="pollen-progress"
              />
              <text x="50" y="50" text-anchor="middle" dy=".3em" class="level-text">${data.levelTomorrow}/4</text>
            </svg>
            <div class="concentration">${data.concentrationTomorrow} μg/m³</div>
            <div class="level-label" style="color: ${colorTomorrow}">${this.getLevelLabel(data.levelTomorrow)}</div>
          </div>
        </div>
      </div>
    `;
  }

  protected render() {
    if (!this.config || !this.hass) {
      return html``;
    }

    const title = this.config.title || 'Pollen';
    const location = this.config.location || 'Bordeaux';

    const gramine = this.getPollenData('gramine');
    const aulne = this.getPollenData('aulne');
    const bouleau = this.getPollenData('bouleau');
    const olivier = this.getPollenData('olivier');
    const ambroisie = this.getPollenData('ambroisie');
    const armoise = this.getPollenData('armoise');

    return html`
      <div class="pollen-dashboard">
        <div class="dashboard-header">
          <ha-icon icon="mdi:flower-pollen" class="header-icon"></ha-icon>
          <div class="header-text">
            <h1 class="title">${title}</h1>
            <div class="location">${location}</div>
          </div>
        </div>

        <div class="pollen-grid">
          ${this.renderPollenItem('mdi:grass', 'Graminées', gramine)}
          ${this.renderPollenItem('mdi:tree', 'Aulne', aulne)}
          ${this.renderPollenItem('mdi:tree-outline', 'Bouleau', bouleau)}
          ${this.renderPollenItem('mdi:leaf', 'Olivier', olivier)}
          ${this.renderPollenItem('mdi:flower', 'Ambroisie', ambroisie)}
          ${this.renderPollenItem('mdi:sprout', 'Armoise', armoise)}
        </div>

        <div class="legend">
          <div class="legend-item">
            <span class="legend-dot" style="background: #34a853"></span>
            <span>Faible (1)</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot" style="background: #fbbc04"></span>
            <span>Modéré (2)</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot" style="background: #ff9800"></span>
            <span>Élevé (3)</span>
          </div>
          <div class="legend-item">
            <span class="legend-dot" style="background: #f44336"></span>
            <span>Très élevé (4)</span>
          </div>
        </div>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      .pollen-dashboard {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 24px;
        padding: 32px;
        color: white;
        font-family: 'Google Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .dashboard-header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 32px;
      }

      .header-icon {
        --mdi-icon-size: 48px;
        color: rgba(255, 255, 255, 0.9);
      }

      .header-text {
        flex: 1;
      }

      .title {
        font-size: 36px;
        font-weight: 500;
        margin: 0;
        letter-spacing: -0.5px;
      }

      .location {
        font-size: 16px;
        opacity: 0.8;
        margin-top: 4px;
      }

      .pollen-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 20px;
        margin-bottom: 24px;
      }

      .pollen-item {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 20px;
        padding: 24px;
        backdrop-filter: blur(20px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        transition: transform 0.2s, box-shadow 0.2s;
      }

      .pollen-item:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
      }

      .pollen-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
      }

      .pollen-header ha-icon {
        --mdi-icon-size: 28px;
        color: rgba(255, 255, 255, 0.9);
      }

      .pollen-name {
        font-size: 18px;
        font-weight: 500;
      }

      .pollen-comparison {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
      }

      .pollen-day {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }

      .day-label {
        font-size: 12px;
        font-weight: 500;
        opacity: 0.8;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .pollen-ring {
        width: 100px;
        height: 100px;
      }

      .pollen-progress {
        transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .level-text {
        font-size: 20px;
        font-weight: 600;
        fill: white;
      }

      .concentration {
        font-size: 13px;
        font-weight: 500;
        opacity: 0.9;
      }

      .level-label {
        font-size: 12px;
        font-weight: 600;
        padding: 4px 12px;
        border-radius: 12px;
        background: rgba(0, 0, 0, 0.2);
      }

      .legend {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 20px;
        padding-top: 20px;
        border-top: 1px solid rgba(255, 255, 255, 0.2);
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        opacity: 0.9;
      }

      .legend-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        box-shadow: 0 0 8px currentColor;
      }

      @media (max-width: 600px) {
        .pollen-dashboard {
          padding: 20px;
        }

        .pollen-grid {
          grid-template-columns: 1fr;
        }

        .title {
          font-size: 28px;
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
  type: 'pollen-dashboard-card',
  name: 'Pollen Dashboard Card',
  description: 'A modern pollen levels dashboard card for Home Assistant',
  preview: true,
});

console.info(
  `%c POLLEN-DASHBOARD-CARD %c v1.0.0 `,
  'color: white; background: #667eea; font-weight: 700;',
  'color: #667eea; background: white; font-weight: 700;'
);
