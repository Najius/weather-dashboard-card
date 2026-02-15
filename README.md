# Weather Dashboard Card for Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![GitHub Release](https://img.shields.io/github/release/enguerranavril/weather-dashboard-card.svg)](https://github.com/enguerranavril/weather-dashboard-card/releases)
[![License](https://img.shields.io/github/license/enguerranavril/weather-dashboard-card.svg)](LICENSE)

A beautiful, modern weather and pollen dashboard card for Home Assistant inspired by premium weather apps.

![Weather Dashboard Card](screenshots/preview.png)

## Features

- 🌅 **Sun Times** - Sunrise and sunset tracking
- 🌡️ **Air Quality** - Visual air quality index with gradient indicator
- 👁️ **Visibility** - Current visibility conditions
- 💧 **Humidity** - Humidity levels with dew point
- 🔽 **Pressure** - Atmospheric pressure with circular gauge
- 🌾 **Pollen Tracking** - Multi-category pollen levels (Herbe, Arbres, Herbacées)
- 🎨 **Beautiful Design** - Modern UI with rounded cards and smooth animations
- 🌙 **Theme Support** - Adapts to your Home Assistant theme

## Installation

### HACS (Recommended)

1. Open HACS in your Home Assistant instance
2. Click on "Frontend"
3. Click the three dots in the top right corner
4. Select "Custom repositories"
5. Add this repository URL: `https://github.com/enguerranavril/weather-dashboard-card`
6. Select category: "Lovelace"
7. Click "Add"
8. Find "Weather Dashboard Card" in HACS and install it
9. Restart Home Assistant

### Manual Installation

1. Download the `weather-dashboard-card.js` file from the [latest release](https://github.com/enguerranavril/weather-dashboard-card/releases)
2. Copy it to your `config/www` folder
3. Add the resource in your Lovelace dashboard:
   ```yaml
   resources:
     - url: /local/weather-dashboard-card.js
       type: module
   ```
4. Restart Home Assistant

## Usage

### Basic Configuration

Add the card to your Lovelace dashboard:

```yaml
type: custom:weather-dashboard-card
name: Bordeaux
```

### Full Configuration

```yaml
type: custom:weather-dashboard-card
name: Bordeaux
weather_entity: weather.home
sun_entity: sun.sun
air_quality_entity: sensor.air_quality_index
visibility_entity: sensor.visibility
humidity_entity: sensor.humidity
pressure_entity: sensor.pressure
show_pollen: true
show_air_quality: true
pollen_entities:
  herbe:
    - sensor.pollen_grass_today
    - sensor.pollen_grass_tomorrow
  arbres:
    - sensor.pollen_trees_today
    - sensor.pollen_trees_tomorrow
  herbacees:
    - sensor.pollen_weeds_today
    - sensor.pollen_weeds_tomorrow
```

## Configuration Options

| Name | Type | Default | Description |
|------|------|---------|-------------|
| `type` | string | **Required** | `custom:weather-dashboard-card` |
| `name` | string | `Weather` | Location name displayed in header |
| `weather_entity` | string | Optional | Weather entity ID |
| `sun_entity` | string | Optional | Sun entity ID (usually `sun.sun`) |
| `air_quality_entity` | string | Optional | Air quality sensor entity ID |
| `visibility_entity` | string | Optional | Visibility sensor entity ID |
| `humidity_entity` | string | Optional | Humidity sensor entity ID |
| `pressure_entity` | string | Optional | Pressure sensor entity ID |
| `show_pollen` | boolean | `true` | Show pollen tracking section |
| `show_air_quality` | boolean | `true` | Show air quality card |
| `pollen_entities` | object | Optional | Pollen sensor entities (see below) |

### Pollen Entities Structure

```yaml
pollen_entities:
  herbe:
    - sensor.pollen_grass_level
  arbres:
    - sensor.pollen_trees_level
  herbacees:
    - sensor.pollen_weeds_level
```

## Screenshots

### Main Dashboard
![Main Dashboard](screenshots/main-dashboard.png)

### Pollen Details - Herbe
![Pollen Herbe](screenshots/pollen-herbe.png)

### Pollen Details - Arbres
![Pollen Arbres](screenshots/pollen-arbres.png)

### Pollen Details - Herbacées
![Pollen Herbacées](screenshots/pollen-herbacees.png)

## Development

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Setup

```bash
# Clone the repository
git clone https://github.com/enguerranavril/weather-dashboard-card.git
cd weather-dashboard-card

# Install dependencies
npm install

# Build the card
npm run build

# Watch for changes (development mode)
npm run watch
```

### Development in Home Assistant

1. Build the card with `npm run watch`
2. Copy `dist/weather-dashboard-card.js` to your Home Assistant `www` folder
3. Add the resource to your Lovelace configuration
4. Refresh your browser

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Credits

Inspired by premium weather applications and modern UI/UX design principles.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you like this card, please consider:
- ⭐ Starring the repository
- 🐛 [Reporting bugs](https://github.com/enguerranavril/weather-dashboard-card/issues)
- 💡 [Suggesting features](https://github.com/enguerranavril/weather-dashboard-card/issues)
- ☕ [Buying me a coffee](https://www.buymeacoffee.com/enguerranavril)

## Changelog

See [RELEASES](https://github.com/enguerranavril/weather-dashboard-card/releases) for version history.
