// ==========================================
// File: wiki-api.js
// ==========================================

const LANGUAGES = {
  he: { code: 'he', short: 'עב', name: 'עברית',    speech: 'he-IL', dir: 'rtl' },
  en: { code: 'en', short: 'EN', name: 'English',  speech: 'en-US', dir: 'ltr' },
  es: { code: 'es', short: 'ES', name: 'Español',  speech: 'es-ES', dir: 'ltr' },
  fr: { code: 'fr', short: 'FR', name: 'Français', speech: 'fr-FR', dir: 'ltr' },
  de: { code: 'de', short: 'DE', name: 'Deutsch',  speech: 'de-DE', dir: 'ltr' },
  ru: { code: 'ru', short: 'RU', name: 'Русский',  speech: 'ru-RU', dir: 'ltr' },
  ar: { code: 'ar', short: 'AR', name: 'العربية',  speech: 'ar-SA', dir: 'rtl' },
  it: { code: 'it', short: 'IT', name: 'Italiano', speech: 'it-IT', dir: 'ltr' }
};

const PLACE_TYPES = {
  historic: {
    key: 'historic',
    color: '#f59e0b',
    icon: '🏛️',
    label: {
      he: 'היסטוריה ואתרים', en: 'History & Sites', es: 'Historia y Sitios', fr: 'Histoire et Sites',
      de: 'Geschichte', ru: 'История', ar: 'تاريخ ومعالم', it: 'Storia e Siti'
    }
  },
  culture: {
    key: 'culture',
    color: '#c084fc',
    icon: '🎨',
    label: {
      he: 'תרבות ומוזיאונים', en: 'Culture & Museums', es: 'Cultura y Museos', fr: 'Culture et Musées',
      de: 'Kultur & Museen', ru: 'Культура и музеи', ar: 'ثقافة ومتاحف', it: 'Cultura e Musei'
    }
  },
  nature: {
    key: 'nature',
    color: '#4ade80',
    icon: '🌳',
    label: {
      he: 'טבע ופארקים', en: 'Nature & Parks', es: 'Naturaleza y Parques', fr: 'Nature et Parcs',
      de: 'Natur & Parks', ru: 'Природа и парки', ar: 'طبيعة وحدائق', it: 'Natura e Parchi'
    }
  },
  general: {
    key: 'general',
    color: '#38bdf8',
    icon: '📍',
    label: {
      he: 'אתרים ומבנים', en: 'Sites & Buildings', es: 'Sitios y Edificios', fr: 'Sites et Bâtiments',
      de: 'Orte & Gebäude', ru: 'Места и здания', ar: 'مواقع ومباني', it: 'Luoghi ed Edifici'
    }
  }
};

function classifyPlace(title, description = '', categories = []) {
  const text = `${title} ${description} ${categories.join(' ')}`.toLowerCase();

  if (/מוזיאון|גלריה|תיאטרון|אמנות|תרבות|ספרייה|museum|gallery|theatre|theater|art|culture|museo|musée|музей|театр|متحف|مسرح/.test(text)) {
    return PLACE_TYPES.culture;
  }
  if (/פארק|גן |גנים|חוף|נמל|נחל|יער|שמורה|תצפית|park|garden|beach|port|nature|parque|jardin|playa|парк|сад|пляж|حديقة|شاطئ|parco|giardino/.test(text)) {
    return PLACE_TYPES.nature;
  }
  if (/היסטור|עתיק|אנדרטה|מבצר|מסגד|כנסייה|בית כנסת|מגדל|ארכיאולוג|מורשת|מצודה|כיכר|historic|monument|ancient|mosque|church|synagogue|tower|memorial|historia|iglesia|château|истор|памятник|церковь|تاريخ|مسجد|كنيسة|storia|chiesa/.test(text)) {
    return PLACE_TYPES.historic;
  }
  return PLACE_TYPES.general;
}

async function fetchWikiPlaces(lat, lng, radiusMeters = 1500, lang = 'he') {
  const clampedRadius = Math.max(300, Math.min(10000, Math.round(radiusMeters)));
  const limit = clampedRadius > 3000 ? 35 : 20;

  const endpoint = `https://${lang}.wikipedia.org/w/api.php`;
  const geoParams = new URLSearchParams({
    action: 'query',
    list: 'geosearch',
    gscoord: `${lat}|${lng}`,
    gsradius: String(clampedRadius),
    gslimit: String(limit),
    format: 'json',
    origin: '*'
  });

  const geoRes = await fetch(`${endpoint}?${geoParams}`);
  const geoData = await geoRes.json();
  const results = geoData?.query?.geosearch || [];
  if (!results.length) return [];

  const pageIds = results.map(r => r.pageid).join('|');
  const metaParams = new URLSearchParams({
    action: 'query',
    pageids: pageIds,
    prop: 'description|categories',
    cllimit: '50',
    format: 'json',
    origin: '*'
  });

  const metaRes = await fetch(`${endpoint}?${metaParams}`);
  const metaData = await metaRes.json();
  const pages = metaData?.query?.pages || {};

  return results.map(item => {
    const page = pages[item.pageid] || {};
    const shortDesc = page.description || '';
    const cats = (page.categories || []).map(c => c.title);
    const typeInfo = classifyPlace(item.title, shortDesc, cats);

    return {
      id: `wiki-${lang}-${item.pageid}`,
      pageId: item.pageid,
      lang,
      source: 'wiki',
      title: item.title,
      lat: item.lat,
      lng: item.lon,
      type: typeInfo
    };
  });
}

async function fetchWikiDetails(pageId, lang = 'he') {
  const endpoint = `https://${lang}.wikipedia.org/w/api.php`;
  const params = new URLSearchParams({
    action: 'query',
    pageids: pageId,
    prop: 'extracts|pageimages',
    exintro: '1',
    explaintext: '1',
    exsentences: '4',
    piprop: 'thumbnail',
    pithumbsize: '400',
    format: 'json',
    origin: '*'
  });

  const res = await fetch(`${endpoint}?${params}`);
  const data = await res.json();
  const page = data?.query?.pages?.[pageId] || {};

  const fallbacks = {
    he: 'אין תיאור זמין עבור מקום זה.',
    en: 'No description available for this place.',
    es: 'No hay descripción disponible para este lugar.',
    fr: 'Aucune description disponible pour ce lieu.',
    de: 'Keine Beschreibung für diesen Ort verfügbar.',
    ru: 'Описание для этого места недоступно.',
    ar: 'لا يتوفر وصف لهذا المكان.',
    it: 'Nessuna descrizione disponibile per questo luogo.'
  };

  return {
    description: page.extract || fallbacks[lang] || fallbacks.en,
    image: page.thumbnail?.source || null
  };
}
