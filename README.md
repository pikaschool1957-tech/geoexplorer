# GeoExplorer

GeoExplorer is a multilingual, mobile-friendly map for discovering nearby places using Wikipedia data.

**Live demo:** https://pikaschool1957-tech.github.io/geoexplorer/

## Features

- Interactive Leaflet/OpenStreetMap map
- Searches for nearby Wikipedia places within the current viewport
- Category filters: history, culture, nature, and general sites
- Place summaries and thumbnails from Wikipedia
- Distance calculation from the user's location
- Automatic nearby-place selection
- Optional search whenever the map moves
- Text-to-speech descriptions
- Hebrew as the default language, with English, Spanish, French, German, Russian, Arabic, and Italian interfaces

## Controls

- **חפש באזור זה / Search Here** — search the current map area
- **Category chips** — filter the displayed places
- **🎯** — center the map on your location
- **📝** — show or hide place descriptions
- **🔊 / 🔇** — enable or disable automatic audio descriptions
- **🔄** — enable or disable automatic searching while moving the map
- **Language selector** — switch the interface and Wikipedia language
- **Place card** — shows the title, category, summary, image, and distance

## How it works

1. Leaflet renders the OpenStreetMap map.
2. The browser requests location permission for local distance and auto-selection features.
3. `wiki-api.js` queries the Wikipedia geosearch API for places near the map center.
4. Wikipedia descriptions and thumbnails are loaded when a place is selected.
5. `speech-ui.js` translates UI strings and uses the browser's speech synthesis for optional audio guides.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Main page and interface structure |
| `style.css` | Responsive layout and map/card styling |
| `map.js` | Map setup, viewport search, markers, and geolocation |
| `wiki-api.js` | Wikipedia API queries and place categorization |
| `speech-ui.js` | Languages, speech synthesis, place cards, and UI text |
| `leaflet.js` / `leaflet.css` | Local Leaflet library and styles |

## Run locally

Because the app uses browser APIs and can be hosted as static files, open it through a local web server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080/`.

Location and speech features depend on browser support and permissions. Some browsers require HTTPS or `localhost` for geolocation.

## APIs and services

- [Leaflet](https://leafletjs.com/) — interactive maps
- [OpenStreetMap](https://www.openstreetmap.org/) — map tiles
- [Wikipedia API](https://www.mediawiki.org/wiki/API:Main_page) — geosearch, descriptions, categories, and thumbnails
- [Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API) — text-to-speech playback

## License

No license has been specified for this repository. Before reuse or redistribution, add a license or request permission from the author.
