// ==========================================
// File: speech-ui.js
// ==========================================

const SPEECH_LOCALES = {
  he: 'he-IL', en: 'en-US', es: 'es-ES', fr: 'fr-FR',
  de: 'de-DE', ru: 'ru-RU', ar: 'ar-SA', it: 'it-IT'
};

const UI_STRINGS = {
  he: {
    searching: '⏳ מחפש...', foundBtn: '🔍 נמצאו {n} (רדיוס {r})', searchHereBtn: '🔍 חפש כאן (רדיוס {r})',
    errorBtn: '⚠️ שגיאה', loadingDesc: 'טוען תיאור...', speakBtn: '🔊 הקרא',
    mAway: 'מ\' ממך', kmAway: 'ק"מ ממך', mUnit: 'מ\'', kmUnit: 'ק"מ',
    chips: { all: 'הכל', historic: 'היסטוריה', culture: 'תרבות', nature: 'טבע', general: 'כללי' }
  },
  en: {
    searching: '⏳ Searching...', foundBtn: '🔍 Found {n} ({r})', searchHereBtn: '🔍 Search Here ({r})',
    errorBtn: '⚠️ Error', loadingDesc: 'Loading...', speakBtn: '🔊 Speak',
    mAway: 'm away', kmAway: 'km away', mUnit: 'm', kmUnit: 'km',
    chips: { all: 'All', historic: 'History', culture: 'Culture', nature: 'Nature', general: 'General' }
  },
  es: {
    searching: '⏳ Buscando...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 Buscar ({r})',
    errorBtn: '⚠️ Error', loadingDesc: 'Cargando...', speakBtn: '🔊 Escuchar',
    mAway: 'm', kmAway: 'km', mUnit: 'm', kmUnit: 'km',
    chips: { all: 'Todo', historic: 'Historia', culture: 'Cultura', nature: 'Naturaleza', general: 'General' }
  },
  fr: {
    searching: '⏳ Recherche...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 Chercher ({r})',
    errorBtn: '⚠️ Erreur', loadingDesc: 'Chargement...', speakBtn: '🔊 Écouter',
    mAway: 'm', kmAway: 'km', mUnit: 'm', kmUnit: 'km',
    chips: { all: 'Tout', historic: 'Histoire', culture: 'Culture', nature: 'Nature', general: 'Général' }
  },
  de: {
    searching: '⏳ Suche...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 Suchen ({r})',
    errorBtn: '⚠️ Fehler', loadingDesc: 'Laden...', speakBtn: '🔊 Vorlesen',
    mAway: 'm entfernt', kmAway: 'km entfernt', mUnit: 'm', kmUnit: 'km',
    chips: { all: 'Alle', historic: 'Geschichte', culture: 'Kultur', nature: 'Natur', general: 'Allgemein' }
  },
  ru: {
    searching: '⏳ Поиск...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 Искать ({r})',
    errorBtn: '⚠️ Ошибка', loadingDesc: 'Загрузка...', speakBtn: '🔊 Озвучить',
    mAway: 'м', kmAway: 'км', mUnit: 'м', kmUnit: 'км',
    chips: { all: 'Все', historic: 'История', culture: 'Культура', nature: 'Природа', general: 'Общее' }
  },
  ar: {
    searching: '⏳ بحث...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 ابحث ({r})',
    errorBtn: '⚠️ خطأ', loadingDesc: 'تحميل...', speakBtn: '🔊 استمع',
    mAway: 'م', kmAway: 'كم', mUnit: 'م', kmUnit: 'كم',
    chips: { all: 'الكل', historic: 'تاريخ', culture: 'ثقافة', nature: 'طبيعة', general: 'عام' }
  },
  it: {
    searching: '⏳ Ricerca...', foundBtn: '🔍 {n} ({r})', searchHereBtn: '🔍 Cerca ({r})',
    errorBtn: '⚠️ Errore', loadingDesc: 'Caricamento...', speakBtn: '🔊 Ascolta',
    mAway: 'm', kmAway: 'km', mUnit: 'm', kmUnit: 'km',
    chips: { all: 'Tutto', historic: 'Storia', culture: 'Cultura', nature: 'Natura', general: 'Generale' }
  }
};

let currentLang = 'he';
let isTextEnabled = true;
let isAudioEnabled = false;
let selectedPlace = null;
let availableVoices = [];

function loadVoices() {
  if ('speechSynthesis' in window) {
    availableVoices = window.speechSynthesis.getVoices();
  }
}
loadVoices();
if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function t(key) {
  return (UI_STRINGS[currentLang] || UI_STRINGS.en)[key];
}

function formatRadius(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} ${t('kmUnit')}` : `${meters} ${t('mUnit')}`;
}

function speakText(text, langCode = currentLang) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();

  const targetLocale = SPEECH_LOCALES[langCode] || 'en-US';
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = targetLocale;

  if (!availableVoices.length) loadVoices();
  const voice = availableVoices.find(v => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
                availableVoices.find(v => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
  if (voice) utter.voice = voice;

  window.speechSynthesis.speak(utter);
}

function applyLanguageUI() {
  document.documentElement.lang = currentLang;
  document.getElementById('speak-now-btn').textContent = t('speakBtn');
  const chips = t('chips');
  document.getElementById('chip-all').textContent = chips.all;
  document.getElementById('chip-historic').innerHTML = `<span style="color:#f59e0b">●</span> ${chips.historic}`;
  document.getElementById('chip-culture').innerHTML = `<span style="color:#c084fc">●</span> ${chips.culture}`;
  document.getElementById('chip-nature').innerHTML = `<span style="color:#4ade80">●</span> ${chips.nature}`;
  document.getElementById('chip-general').innerHTML = `<span style="color:#38bdf8">●</span> ${chips.general}`;
}

async function onPlaceSelected(place) {
  if (!isTextEnabled && !isAudioEnabled) return;
  selectedPlace = place;
  const placeLang = place.lang || currentLang;

  if (!place.description) {
    if (isTextEnabled) {
      document.getElementById('place-card').dir = (placeLang === 'he' || placeLang === 'ar') ? 'rtl' : 'ltr';
      document.getElementById('place-type-badge').textContent = `${place.type.icon} ${place.type.label[placeLang] || place.type.label.en}`;
      document.getElementById('place-type-badge').style.color = place.type.color;
      document.getElementById('place-title').textContent = place.title;
      document.getElementById('place-desc').textContent = t('loadingDesc');
      document.getElementById('place-img').classList.add('hidden');
      document.getElementById('place-card').classList.remove('hidden');
    }
    const details = await fetchWikiDetails(place.pageId, placeLang);
    place.description = details.description;
    place.image = details.image;
  }

  if (isTextEnabled) {
    document.getElementById('place-card').dir = (placeLang === 'he' || placeLang === 'ar') ? 'rtl' : 'ltr';
    document.getElementById('place-type-badge').textContent = `${place.type.icon} ${place.type.label[placeLang] || place.type.label.en}`;
    document.getElementById('place-type-badge').style.color = place.type.color;
    document.getElementById('place-title').textContent = place.title;
    document.getElementById('place-desc').textContent = place.description;

    const imgEl = document.getElementById('place-img');
    if (place.image) {
      imgEl.src = place.image;
      imgEl.classList.remove('hidden');
    } else {
      imgEl.classList.add('hidden');
    }

    const dist = Math.round(getDistanceMeters(userPos.lat, userPos.lng, place.lat, place.lng));
    document.getElementById('place-dist').textContent = dist < 1000 ? `${dist} ${t('mAway')}` : `${(dist / 1000).toFixed(1)} ${t('kmAway')}`;
    document.getElementById('place-card').classList.remove('hidden');
  } else {
    document.getElementById('place-card').classList.add('hidden');
  }

  if (isAudioEnabled) {
    speakText(`${place.title}. ${place.description}`, placeLang);
  }
}

document.getElementById('toggle-text-btn').onclick = e => {
  isTextEnabled = !isTextEnabled;
  e.currentTarget.classList.toggle('active', isTextEnabled);
  if (!isTextEnabled) document.getElementById('place-card').classList.add('hidden');
  else if (selectedPlace) onPlaceSelected(selectedPlace);
};

document.getElementById('toggle-audio-btn').onclick = e => {
  isAudioEnabled = !isAudioEnabled;
  e.currentTarget.classList.toggle('active', isAudioEnabled);
  e.currentTarget.textContent = isAudioEnabled ? '🔊' : '🔇';
  if (isAudioEnabled) {
    if ('speechSynthesis' in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    if (selectedPlace && selectedPlace.description) speakText(`${selectedPlace.title}. ${selectedPlace.description}`, selectedPlace.lang || currentLang);
  } else {
    window.speechSynthesis.cancel();
  }
};

document.getElementById('close-card-btn').onclick = () => {
  document.getElementById('place-card').classList.add('hidden');
  window.speechSynthesis.cancel();
};

document.getElementById('speak-now-btn').onclick = () => {
  if (selectedPlace && selectedPlace.description) {
    speakText(`${selectedPlace.title}. ${selectedPlace.description}`, selectedPlace.lang || currentLang);
  }
};
