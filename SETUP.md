# Setup Guide

## Pushing to GitHub

1. Create a new repository on GitHub named `weather-dashboard-card`

2. Add the remote and push:
   ```bash
   cd "/Users/enguerranavril/Antigravity/Home Assistant/weather-dashboard-card"
   git remote add origin https://github.com/Najius/weather-dashboard-card.git
   git branch -M main
   git push -u origin main
   ```

## Building the Card

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the card:
   ```bash
   npm run build
   ```

   This will create `dist/weather-dashboard-card.js`

## Testing Locally

1. Start the development server:
   ```bash
   npm run watch
   ```

2. Copy the built file to your Home Assistant:
   ```bash
   cp dist/weather-dashboard-card.js /path/to/homeassistant/config/www/
   ```

3. Add the resource in Home Assistant:
   ```yaml
   resources:
     - url: /local/weather-dashboard-card.js?v=1.0.0
       type: module
   ```

4. Add the card to your dashboard:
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
   ```

## Creating a Release

1. Create a git tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. Create a release on GitHub:
   - Go to your repository on GitHub
   - Click "Releases" → "Create a new release"
   - Choose the tag `v1.0.0`
   - Title: "v1.0.0"
   - Description: Release notes
   - Click "Publish release"

3. The GitHub Action will automatically build and attach the `weather-dashboard-card.js` file

## Adding Screenshots

1. Take screenshots of your card in action
2. Save them to the `screenshots/` folder:
   - `preview.png` - Main preview
   - `main-dashboard.png` - Full dashboard view
   - `pollen-herbe.png` - Herbe tab
   - `pollen-arbres.png` - Arbres tab
   - `pollen-herbacees.png` - Herbacées tab

3. Commit and push:
   ```bash
   git add screenshots/
   git commit -m "Add screenshots"
   git push
   ```

## HACS Integration

Once you've pushed to GitHub and created your first release:

1. Users can add your repository as a custom repository in HACS
2. Or submit it to the HACS default repositories

## Next Steps

- [ ] Build the project: `npm install && npm run build`
- [ ] Test locally in Home Assistant
- [ ] Add screenshots
- [ ] Push to GitHub
- [ ] Create first release
- [ ] Share with the community!
