// ==========================================
// File: map.js
// ==========================================

let userPos = { lat: 32.0552, lng: 34.7567 };
let activeTypeFilter = 'all';
let loadedPlaces = [];
let isAutoSearch = false;
let moveDebounceTimer = null;
let autoTriggeredIds = new Set();

const map = L.map('map', { zoomControl: false }).setView(L.latLng(userPos.lat, userPos.lng), 15);
L.control.zoom({ position: 'bottomleft' }).addTo(map);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

const userDot = L.circleMarker(L.latLng(userPos.lat, userPos.lng), {
  radius: 9, color: '#ffffff', weight: 3, fillColor: '#ef4444', fillOpacity: 1
}).addTo(map);

const placesLayer = L.layerGroup().addTo(map);

function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371e3;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getViewportRadiusMeters() {
  const bounds = map.getBounds();
  const center = bounds.getCenter();
  const ne = bounds.getNorthEast();
  const halfDiag = getDistanceMeters(center.lat, center.lng, ne.lat, ne.lng);
  return Math.max(300, Math.min(10000, Math.round(halfDiag * 0.85)));
}

function renderMarkers() {
  placesLayer.clearLayers();
  const visible = activeTypeFilter === 'all'
    ? loadedPlaces
    : loadedPlaces.filter(p => p.type.key === activeTypeFilter);

  visible.forEach(place => {
    const marker = L.circleMarker(L.latLng(place.lat, place.lng), {
      radius: 9, color: '#ffffff', weight: 2, fillColor: place.type.color, fillOpacity: 0.92
    })
    .bindTooltip(`${place.type.icon} ${place.title}`)
    .on('click', () => onPlaceSelected(place));

    marker.placeData = place;
    marker.addTo(placesLayer);
  });
}

async function searchCurrentArea() {
  const searchBtn = document.getElementById('search-btn');
  searchBtn.disabled = true;
  searchBtn.textContent = t('searching');

  try {
    const center = map.getCenter();
    const radius = getViewportRadiusMeters();
    loadedPlaces = await fetchWikiPlaces(center.lat, center.lng, radius, currentLang);
    renderMarkers();
    searchBtn.textContent = t('foundBtn').replace('{n}', loadedPlaces.length).replace('{r}', formatRadius(radius));
  } catch (err) {
    searchBtn.textContent = t('errorBtn');
  } finally {
    searchBtn.disabled = false;
  }
}

document.querySelectorAll('.chip').forEach(chip => {
  chip.onclick = () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeTypeFilter = chip.dataset.type;
    renderMarkers();
  };
});

document.getElementById('toggle-auto-btn').onclick = e => {
  isAutoSearch = !isAutoSearch;
  e.currentTarget.classList.toggle('active', isAutoSearch);
  if (isAutoSearch) searchCurrentArea();
};

document.getElementById('lang-select').onchange = e => {
  currentLang = e.target.value;
  window.speechSynthesis.cancel();
  document.getElementById('place-card').classList.add('hidden');
  selectedPlace = null;
  applyLanguageUI();
  searchCurrentArea();
};

document.getElementById('search-btn').onclick = searchCurrentArea;
document.getElementById('center-btn').onclick = () => map.setView(L.latLng(userPos.lat, userPos.lng), 16);

map.on('moveend', () => {
  const r = getViewportRadiusMeters();
  document.getElementById('search-btn').textContent = t('searchHereBtn').replace('{r}', formatRadius(r));
  if (isAutoSearch) {
    clearTimeout(moveDebounceTimer);
    moveDebounceTimer = setTimeout(searchCurrentArea, 650);
  }
});

if ('geolocation' in navigator) {
  navigator.geolocation.watchPosition(pos => {
    userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    userDot.setLatLng(L.latLng(userPos.lat, userPos.lng));
    placesLayer.eachLayer(layer => {
      const place = layer.placeData;
      if (!place || autoTriggeredIds.has(place.id)) return;
      if (getDistanceMeters(userPos.lat, userPos.lng, place.lat, place.lng) <= 35) {
        autoTriggeredIds.add(place.id);
        onPlaceSelected(place);
      }
    });
  });
}

applyLanguageUI();
searchCurrentArea();

