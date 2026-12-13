// === @sigdevel audit prototype ===
// Single-file React app that mocks all 5 pages with improved IA, readability,
// mobile nav, and scannable content blocks. Toggle pages via the in-page router.

const {
  useState,
  useEffect,
  useMemo,
  useRef
} = React;

// ---------- Tweakable defaults (editable via Tweaks panel) ----------
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "typography": "serif-sans",
  "decor": 40,
  "density": "comfortable",
  "palette": "dark",
  "lang": "en"
} /*EDITMODE-END*/;

// ---------- Data ----------
const OSS_PROJECTS = [{
  name: "AFL++",
  desc: {
    en: "fuzzing tooling & infra",
    ru: "инструменты и инфраструктура фаззинга"
  },
  url: "https://github.com/AFLplusplus/AFLplusplus"
}, {
  name: "Node.js",
  desc: {
    en: "security hardening / bug reports",
    ru: "хардненинг и репорты"
  },
  url: "https://github.com/nodejs/node"
}, {
  name: "CPython",
  desc: {
    en: "issue reports & test coverage",
    ru: "репорты и покрытие тестами"
  },
  url: "https://github.com/python/cpython"
}, {
  name: "Cppcheck",
  desc: {
    en: "static analysis improvements",
    ru: "улучшения статического анализа"
  },
  url: "https://github.com/danmar/cppcheck"
}, {
  name: "GPAC",
  desc: {
    en: "media pipeline issues",
    ru: "дефекты медиапайплайна"
  },
  url: "https://github.com/gpac/gpac"
}, {
  name: "JPEG XL",
  desc: {
    en: "codec testing & bugs",
    ru: "тестирование кодека, баги"
  },
  url: "https://github.com/libjxl/libjxl"
}];
const REVIEWS = [{
  slug: "gpac-bdu-2025",
  title: {
    en: "GPAC / MP4Box vulnerabilities — BDU 2025 rollup",
    ru: "Обзор уязвимостей GPAC / MP4Box по выгрузке БДУ ФСТЭК 2025"
  },
  date: "2025-11",
  readMin: 12,
  project: "GPAC",
  tags: ["fuzzing", "mp4box", "BDU", "media"],
  abstract: {
    en: "A rollup of GPAC/MP4Box defects disclosed via the national vulnerability database (BDU) in 2025: classes of issues, reproducers, patches, and what structure-aware mutators caught",
    ru: "Обзор дефектов GPAC/MP4Box, раскрытых через БДУ ФСТЭК в 2025: классы проблем, репродьюсеры, патчи и что поймали structure-aware мутаторы"
  }
}];
const TOOLS = [{
  slug: "elf-assistant",
  name: "ELF Assistant",
  status: "stable",
  tags: ["ELF", "mitigations", "browser"],
  useCase: {
    en: "Drop an ELF binary into the browser. Inspect NX, stack canary, PIE, RELRO, and get a draft attack/hardening plan.",
    ru: "Проверка ELF в браузере (основные хар.-ки. NX, stack canary, PIE, RELRO)."
  },
  when: {
    en: "Quick triage during.",
    ru: "Быстрый триаж, без необходимости запуска в CLI."
  },
  href: "/tools/run.html"
}];

// ---------- Primitives ----------
const PAGES = [{
  id: "home",
  label: {
    en: "home",
    ru: "главная"
  }
}, {
  id: "cv",
  label: {
    en: "cv",
    ru: "cv"
  }
}, {
  id: "reviews",
  label: {
    en: "reviews",
    ru: "обзоры"
  }
}, {
  id: "tools",
  label: {
    en: "tools",
    ru: "инструменты"
  }
}, {
  id: "rss",
  label: {
    en: "CVE RSS",
    ru: "CVE RSS"
  }
}];
function useTweaks() {
  const [tweaks, setTweaks] = useState(() => {
    try {
      const saved = localStorage.getItem("sigdevel_tweaks");
      if (saved) return {
        ...TWEAK_DEFAULTS,
        ...JSON.parse(saved)
      };
    } catch (e) {}
    return TWEAK_DEFAULTS;
  });
  useEffect(() => {
    try {
      localStorage.setItem("sigdevel_tweaks", JSON.stringify(tweaks));
    } catch (e) {}
    document.documentElement.dataset.typography = tweaks.typography;
    document.documentElement.dataset.density = tweaks.density;
    document.documentElement.dataset.palette = tweaks.palette;
    document.documentElement.dataset.lang = tweaks.lang;
    document.documentElement.style.setProperty("--decor-opacity", (tweaks.decor / 100).toFixed(2));
  }, [tweaks]);
  return [tweaks, setTweaks];
}
function L({
  en,
  ru,
  lang
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, lang === "ru" ? ru : en);
}

// ---------- Sidebar / Topbar navigation ----------
function SidebarNav({
  page,
  setPage,
  tweaks,
  setTweaks
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const L_ = (en, ru) => tweaks.lang === "ru" ? ru : en;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "mobile-menu-btn",
    onClick: () => setMobileOpen(v => !v),
    "aria-label": "menu"
  }, /*#__PURE__*/React.createElement("span", {
    className: `hamburger ${mobileOpen ? 'open' : ''}`
  }, /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null)), /*#__PURE__*/React.createElement("span", {
    className: "mobile-menu-label"
  }, PAGES.find(p => p.id === page)?.label[tweaks.lang])), /*#__PURE__*/React.createElement("aside", {
    className: `sidebar ${mobileOpen ? 'sidebar--mobile-open' : ''}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "sidebar-brand"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand-mark",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 32 32",
    width: "28",
    height: "28"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "3",
    width: "26",
    height: "26",
    rx: "4",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 12 L12 16 L8 20",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "15",
    y1: "20",
    x2: "24",
    y2: "20",
    stroke: "currentColor",
    strokeWidth: "1.5",
    strokeLinecap: "round"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, "@sigdevel"), /*#__PURE__*/React.createElement("p", {
    className: "sidebar-sub"
  }, L_("offensive research · SDLC · DAST", "offensive research · SDLC · DAST")))), /*#__PURE__*/React.createElement("nav", {
    className: "nav"
  }, PAGES.slice(0, 2).map(p => /*#__PURE__*/React.createElement("a", {
    key: p.id,
    href: `#${p.id}`,
    "aria-current": page === p.id ? "page" : undefined,
    onClick: e => {
      e.preventDefault();
      setPage(p.id);
      setMobileOpen(false);
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-dot",
    "aria-hidden": "true"
  }), p.label[tweaks.lang])), PAGES.slice(2).map(p => /*#__PURE__*/React.createElement("a", {
    key: p.id,
    href: `#${p.id}`,
    "aria-current": page === p.id ? "page" : undefined,
    onClick: e => {
      e.preventDefault();
      setPage(p.id);
      setMobileOpen(false);
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-dot",
    "aria-hidden": "true"
  }), p.label[tweaks.lang]))), /*#__PURE__*/React.createElement("div", {
    className: "sidebar-footer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lang-toggle",
    role: "group",
    "aria-label": "language"
  }, /*#__PURE__*/React.createElement("button", {
    className: tweaks.lang === 'en' ? 'is-active' : '',
    onClick: () => setTweaks(t => ({
      ...t,
      lang: 'en'
    }))
  }, "EN"), /*#__PURE__*/React.createElement("button", {
    className: tweaks.lang === 'ru' ? 'is-active' : '',
    onClick: () => setTweaks(t => ({
      ...t,
      lang: 'ru'
    }))
  }, "RU")), /*#__PURE__*/React.createElement("p", {
    className: "sidebar-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "status-dot",
    "aria-hidden": "true"
  }), L_("available for contract", "открыт к контрактам")))));
}

// ---------- Pages ----------
function RussianArticle({ setPage }) {
  const h = React.createElement;
  const [posts, setPosts] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let controller = null;
    let previousSnapshot = null;
    const refresh = async () => {
      if (controller) return;
      controller = new AbortController();
      try {
        const response = await fetch(window.CveFeed.INDEX_URL, { signal: controller.signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Feed unavailable');
        const entries = window.CveFeed.readSnapshot(await response.json());
        const snapshot = JSON.stringify(entries);
        if (active && snapshot !== previousSnapshot) {
          previousSnapshot = snapshot;
          setPosts(entries);
        }
        if (active) setFailed(false);
      } catch (error) {
        if (active && error.name !== 'AbortError') setFailed(true);
      } finally {
        controller = null;
      }
    };
    const refreshWhenVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    refresh();
    const timer = setInterval(refreshWhenVisible, 60000);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    window.addEventListener('focus', refreshWhenVisible);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window.removeEventListener('focus', refreshWhenVisible);
      if (controller) controller.abort();
    };
  }, []);
  const projects = [
    ['GPAC / MP4Box', /gpac|mp4box/i], ['libjxl / JPEG XL', /libjxl|jpeg.?xl/i],
    ['lwext4', /lwext4/i], ['MediaInfoLib', /mediainfolib/i], ['FFmpeg', /ffmpeg/i],
    ['VVdeC', /vvdec/i], ['MicroQuickJS', /microquickjs/i], ['littlefs', /littlefs/i], ['dhcpcd', /dhcpcd/i]
  ];
  const groups = projects.map(([name, pattern]) => ({ name, entries: [] }));
  const other = { name: 'Другие публикации', entries: [] };
  (posts || []).forEach(post => {
    const searchable = [post.title, ...post.references, ...post.poc].join(' ');
    const index = projects.findIndex(([, pattern]) => pattern.test(searchable));
    if (index >= 0) {
      groups[index].entries.push(post);
      return;
    }
    // New products with an explicit product field in the title get their own group.
    const product = post.title.match(/^CVE-\d{4}-\d+:\s*([^:]{1,60}):/i)?.[1].trim();
    if (!product) {
      other.entries.push(post);
      return;
    }
    let group = groups.find(item => item.name.toLowerCase() === product.toLowerCase());
    if (!group) { group = { name: product, entries: [] }; groups.push(group); }
    group.entries.push(post);
  });
  if (other.entries.length) groups.push(other);
  const accessDate = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
  const sources = [
    ['gpac/gpac', 'https://github.com/gpac/gpac'],
    ['libjxl/libjxl', 'https://github.com/libjxl/libjxl'],
    ['Aladdin-R-D/lwext4', 'https://github.com/Aladdin-R-D/lwext4'],
    ['MediaArea/MediaInfoLib', 'https://github.com/MediaArea/MediaInfoLib'],
    ['FFmpeg/FFmpeg', 'https://github.com/FFmpeg/FFmpeg'],
    ['fraunhoferhhi/vvdec', 'https://github.com/fraunhoferhhi/vvdec'],
    ['bellard/mquickjs', 'https://github.com/bellard/mquickjs'],
    ['littlefs-project/littlefs', 'https://github.com/littlefs-project/littlefs'],
    ['NetworkConfiguration/dhcpcd', 'https://github.com/NetworkConfiguration/dhcpcd']
  ];
  const sourceNumbers = { 'GPAC / MP4Box': 1, 'libjxl / JPEG XL': 2, 'lwext4': 3,
    'MediaInfoLib': 4, 'FFmpeg': 5, 'VVdeC': 6, 'MicroQuickJS': 7, 'littlefs': 8, 'dhcpcd': 9 };
  const feedLink = () => h('a', { href: '#rss', onClick: e => { e.preventDefault(); setPage('rss'); } }, 'ленте CVE RSS');
  return h('article', { className: 'research-paper' },
    h('header', { className: 'paper-header' },
      h('h1', null, 'ИССЛЕДОВАНИЕ БЕЗОПАСНОСТИ ПРОГРАММНОГО ОБЕСПЕЧЕНИЯ С ОТКРЫТЫМ ИСХОДНЫМ КОДОМ'),
      h('p', { className: 'paper-label' }, 'УДК 004.056 + 004.415.53'),
      h('div', { className: 'paper-author' },
        h('strong', null, 'Шведов Александр'), h('span', null, 'SDLC-инженер, DAST-исследователь'),
        h('span', null, 'E-mail: ', h('a', { href: 'mailto:shvedov@gmx.com' }, 'shvedov@gmx.com')),
        h('span', null, 'GitHub: ', h('a', { href: 'https://github.com/sigdevel' }, 'github.com/sigdevel')))),
    h('section', { className: 'paper-section paper-abstract' }, h('h2', null, 'Аннотация'),
      h('p', null, 'Страница представляет собой попытку собрать основные направления интересов, с опубликованными результатами изысканий в сфере безопасности ПО. В центре внимания - динамический анализ, фаззинг и выявление дефектов при обработке структурированных данных. Публикации об уязвимостях и материалы к ним собраны в ', feedLink(), '.'),
      h('p', { className: 'paper-keywords' }, h('strong', null, 'Ключевые слова: '), 'информационная безопасность, SDLC, DAST, фаззинг, анализ уязвимостей, открытое программное обеспечение.')),
    h('section', { className: 'paper-section' }, h('h2', null, 'Тезисы'),
      h('ol', { className: 'paper-theses' },
        h('li', null, 'Исследование безопасности приложений методами динамического анализа и фаззинга, в том числе с учётом структуры входных данных.'),
        h('li', null, 'Разработка инструментов и тестовых окружений для анализа программного обеспечения и воспроизведения дефектов.'),
        h('li', null, 'Проведение работ по оценке безопасности и подготовке к сертификации; публикация результатов и взаимодействие с разработчиками открытых проектов.')),
      h('p', null, 'В исследованиях применяется инструментарий фаззинга AFL++; сведения об опыте и проектах приведены в ', h('a', { href: '#cv', onClick: e => { e.preventDefault(); setPage('cv'); } }, 'CV'), '.')),
    h('section', { className: 'paper-section' }, h('h2', null, 'Аргументация'),
      h('p', null, 'Практическую основу составляют публикации об обнаруженных уязвимостях. Ниже записи из ', feedLink(), ' сгруппированы по исследованным продуктам; каждая ссылка ведёт к соответствующей публикации или записи CVE.'),
      !posts && !failed && h('p', { role: 'status' }, 'Загрузка публикаций…'),
      failed && h('p', { role: 'alert' }, 'Не удалось загрузить публикации. Откройте ', feedLink(), '.'),
      posts && h('div', { className: 'paper-findings' }, groups.filter(group => group.entries.length).map(group =>
        h('details', { className: 'paper-project', key: group.name },
          h('summary', null, h('span', null, group.name, sourceNumbers[group.name] && h('a', { className: 'paper-citation', href: `#paper-source-${sourceNumbers[group.name]}`, onClick: event => event.stopPropagation(), 'aria-label': `Источник ${sourceNumbers[group.name]}: ${group.name}` }, ` [${sourceNumbers[group.name]}]`)), h('span', { className: 'paper-count' }, group.entries.length, ' публ.')),
          h('ul', null, group.entries.map(post => h('li', { key: post.url }, h('a', { href: post.url, target: '_blank', rel: 'noopener noreferrer' }, post.title), post.date && h('time', { dateTime: post.date }, post.date))))))),
      h('p', { className: 'paper-note' }, 'Для GPAC, libjxl и lwext4 исходный код исследуемых проектов доступен в репозиториях [1, 2, 3]. Число публикаций отражает содержимое ленты и может меняться.')),
    h('section', { className: 'paper-section paper-sources' }, h('h2', null, 'Источники'),
      h('ol', null, sources.map(([name, url], index) => h('li', { key: url, id: `paper-source-${index + 1}` }, name, ' : репозиторий исходного кода. - Текст : электронный // GitHub : сайт. - URL: ', h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, url), ` (дата обращения: ${accessDate}).`))))
  );
}
function HomePage({
  tweaks,
  setPage
}) {
  const lang = tweaks.lang;
  if (lang === "ru") return React.createElement(RussianArticle, { setPage });
  return /*#__PURE__*/React.createElement("div", {
    className: "page"
  }, /*#__PURE__*/React.createElement("header", {
    className: "hero hero--home"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-grid",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "hero-body"
  }, /*#__PURE__*/React.createElement("p", {
    className: "hero-eyebrow"
  }, lang === "ru" ? "CV · заметки · обзоры" : "CV · notes · reviews"), /*#__PURE__*/React.createElement("h1", {
    className: "hero-title"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Alexander Shvedov",
    ru: "\u0410\u043B\u0435\u043A\u0441\u0430\u043D\u0434\u0440 \u0428\u0432\u0435\u0434\u043E\u0432",
    lang: lang
  })), /*#__PURE__*/React.createElement("p", {
    className: "hero-lead"
  }, /*#__PURE__*/React.createElement(L, {
    en: "SDLC engineer and DAST researcher. I build structure-aware fuzzers, run compliance-grade security reviews for a national certification scheme, and open-source tooling for binary analysis.",
    ru: "SDLC-\u0438\u043D\u0436\u0435\u043D\u0435\u0440 \u0438 DAST-\u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u0435\u043B\u044C. \u0420\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0430 structure-aware \u0444\u0430\u0437\u0437\u0435\u0440\u043E\u0432; \u043F\u0440\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0445 \u0440\u0430\u0431\u043E\u0442 \u043F\u043E \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u044F\u043C \u0424\u0421\u0422\u042D\u041A \u0420\u0424; \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0430 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432.",
    lang: lang
  })), /*#__PURE__*/React.createElement("div", {
    className: "hero-cta"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn btn--primary",
    href: "#cv",
    onClick: e => {
      e.preventDefault();
      setPage("cv");
    }
  }, /*#__PURE__*/React.createElement(L, {
    en: "Read CV",
    ru: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C CV",
    lang: lang
  }), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2192")), /*#__PURE__*/React.createElement("a", {
    className: "btn btn--ghost",
    href: "#reviews",
    onClick: e => {
      e.preventDefault();
      setPage("reviews");
    }
  }, /*#__PURE__*/React.createElement(L, {
    en: "Latest reviews",
    ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u043E\u0431\u0437\u043E\u0440\u044B",
    lang: lang
  }))))), /*#__PURE__*/React.createElement("section", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "01"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "Navigation",
    ru: "\u041D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044F",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "portal-grid"
  }, /*#__PURE__*/React.createElement("a", {
    className: "portal-card",
    href: "#cv",
    onClick: e => {
      e.preventDefault();
      setPage("cv");
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "portal-icon"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "22",
    height: "22",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.6"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "4",
    y: "3",
    width: "16",
    height: "18",
    rx: "2"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "8",
    y1: "8",
    x2: "16",
    y2: "8"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "8",
    y1: "12",
    x2: "16",
    y2: "12"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "8",
    y1: "16",
    x2: "13",
    y2: "16"
  }))), /*#__PURE__*/React.createElement("h3", null, "CV"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement(L, {
    en: "Roles, skills, contributions",
    ru: "\u0420\u043E\u043B\u0438, \u043D\u0430\u0432\u044B\u043A\u0438, \u043A\u043E\u043D\u0442\u0440\u0438\u0431\u044C\u044E\u0442\u0438\u043D\u0433",
    lang: lang
  })), /*#__PURE__*/React.createElement("span", {
    className: "portal-arrow"
  }, "\u2192")), /*#__PURE__*/React.createElement("a", {
    className: "portal-card",
    href: "#reviews",
    onClick: e => {
      e.preventDefault();
      setPage("reviews");
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "portal-icon"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "22",
    height: "22",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.6"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M4 5 L20 5 L20 19 L4 19 Z"
  }), /*#__PURE__*/React.createElement("line", {
    x1: "4",
    y1: "9",
    x2: "20",
    y2: "9"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8",
    cy: "14",
    r: "1.5",
    fill: "currentColor"
  }))), /*#__PURE__*/React.createElement("h3", null, "Reviews"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement(L, {
    en: "Vulnerability write-ups and methodology notes",
    ru: "\u0420\u0430\u0437\u0431\u043E\u0440\u044B \u0443\u044F\u0437\u0432\u0438\u043C\u043E\u0441\u0442\u0435\u0439 \u0438 \u043C\u0435\u0442\u043E\u0434\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438",
    lang: lang
  })), /*#__PURE__*/React.createElement("span", {
    className: "portal-arrow"
  }, "\u2192")), /*#__PURE__*/React.createElement("a", {
    className: "portal-card",
    href: "#tools",
    onClick: e => {
      e.preventDefault();
      setPage("tools");
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "portal-icon"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "22",
    height: "22",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.6"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M14 3 L21 10 L14 17 L14 13 L10 13 L10 17 L3 10 L10 3 L10 7 L14 7 Z"
  }))), /*#__PURE__*/React.createElement("h3", null, "Tools"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement(L, {
    en: "Utilities in development",
    ru: "\u0423\u0442\u0438\u043B\u0438\u0442\u044B \u0432 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0435",
    lang: lang
  })), /*#__PURE__*/React.createElement("span", {
    className: "portal-arrow"
  }, "\u2192")), /*#__PURE__*/React.createElement("a", {
    className: "portal-card",
    href: "#rss",
    onClick: e => {
      e.preventDefault();
      setPage("rss");
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "portal-icon"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "22",
    height: "22",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.6"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 19 a2 2 0 1 1 0 -0.01"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5 12 a7 7 0 0 1 7 7"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M5 5 a14 14 0 0 1 14 14"
  }))), /*#__PURE__*/React.createElement("h3", null, "CVE RSS"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement(L, {
    en: "CVE reports, PoC and references",
    ru: "Публикации CVE, PoC и ссылки",
    lang: lang
  })), /*#__PURE__*/React.createElement("span", {
    className: "portal-arrow"
  }, "\u2192")))));
}
function CvPage({
  tweaks
}) {
  const lang = tweaks.lang;
  const [copied, setCopied] = useState(false);
  const copyEmail = () => {
    navigator.clipboard?.writeText("shvedov@gmx.com").then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "page"
  }, /*#__PURE__*/React.createElement("header", {
    className: "hero hero--cv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-grid",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "cv-hero-layout"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cv-avatar",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cv-avatar-inner"
  }, "AS"), /*#__PURE__*/React.createElement("div", {
    className: "cv-avatar-ring"
  })), /*#__PURE__*/React.createElement("div", {
    className: "cv-hero-text"
  }, /*#__PURE__*/React.createElement("p", {
    className: "hero-eyebrow"
  }, lang === "ru" ? "Резюме · обновлено 04 / 2026" : "CV · updated 04 / 2026"), /*#__PURE__*/React.createElement("h1", {
    className: "hero-title"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Alexander Shvedov",
    ru: "\u0410\u043B\u0435\u043A\u0441\u0430\u043D\u0434\u0440 \u0428\u0432\u0435\u0434\u043E\u0432",
    lang: lang
  })), /*#__PURE__*/React.createElement("p", {
    className: "hero-role"
  }, /*#__PURE__*/React.createElement(L, {
    en: "SDLC engineer \xB7 DAST researcher",
    ru: "SDLC-\u0438\u043D\u0436\u0435\u043D\u0435\u0440 \xB7 DAST-\u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u0435\u043B\u044C",
    lang: lang
  })), /*#__PURE__*/React.createElement("div", {
    className: "cv-contact-row"
  }, /*#__PURE__*/React.createElement("button", {
    className: `chip chip--action ${copied ? 'is-copied' : ''}`,
    onClick: copyEmail
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "14",
    height: "14",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "5",
    width: "18",
    height: "14",
    rx: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M3 7 L12 13 L21 7"
  })), copied ? lang === "ru" ? "скопировано" : "copied" : "shvedov@gmx.com"), /*#__PURE__*/React.createElement("a", {
    className: "chip",
    href: "https://linkedin.com/in/sigdevel",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "14",
    height: "14",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M4 4h4v4H4zM4 10h4v10H4zM10 10h4v2c.6-1.2 2-2.2 4-2 3 0 4 2 4 5v5h-4v-5c0-1.3-.5-2-1.5-2s-2.5.5-2.5 2.5V20h-4z"
  })), "linkedin / sigdevel"), /*#__PURE__*/React.createElement("a", {
    className: "chip",
    href: "https://github.com/sigdevel",
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "14",
    height: "14",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.35-3.37-1.35-.46-1.15-1.12-1.46-1.12-1.46-.91-.62.07-.6.07-.6 1 .07 1.53 1.04 1.53 1.04.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.26-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.39.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.33 4.68-4.56 4.93.36.31.68.92.68 1.86v2.76c0 .27.18.58.69.48A10 10 0 0 0 12 2z"
  })), "github / sigdevel"))))), /*#__PURE__*/React.createElement("nav", {
    className: "toc",
    "aria-label": "sections"
  }, [["about", lang === "ru" ? "О себе" : "About"], ["experience", lang === "ru" ? "Опыт" : "Experience"], ["skills", lang === "ru" ? "Навыки" : "Skills"], ["contrib", lang === "ru" ? "OSS" : "OSS"], ["availability", lang === "ru" ? "Доступность" : "Availability"]].map(([id, label]) => /*#__PURE__*/React.createElement("a", {
    key: id,
    href: `#${id}`,
    onClick: e => {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, label))), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "about"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "01"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "About",
    ru: "\u041E \u0441\u0435\u0431\u0435",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "tldr"
  }, /*#__PURE__*/React.createElement("p", {
    className: "tldr-label"
  }, "TL;DR"), /*#__PURE__*/React.createElement("p", {
    className: "tldr-body"
  }, /*#__PURE__*/React.createElement(L, {
    en: "6+ years of participation in certification of various products from the national certification scheme: formerly as a testing-laboratory analyst, currently as an applicant.",
    ru: "6+ лет участия в сертификации различных продуктов из реестра СЗИ ФСТЭК: в качестве сотрудника испытательной лаборатории (ранее); в качестве заявителя - сейчас.",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "prose"
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      whiteSpace: 'pre-line'
    }
  }, /*#__PURE__*/React.createElement(L, {
    en: "Extensive certification experience under state service requirements (assurance levels 6/4/2):\\n1. Product research in internal audits. Stack: binary analysis, hardware analysis, hunting insecure configurations in product APIs (REST, GraphQL).\\n2. Work across the full regulatory lifecycle (from architectural audit and certification-application filing to finalization of the Protocol results).",
    ru: "Большой опыт проведения сертификаций ФСТЭК (УД6/4/2):\n1. Исследование ПО и ПАК на внутренних аудитах. Стек: бинарный анализ, hardware-анализ, поиск уязвимых конфигураций в API продуктов (REST, GraphQL).\n2. Проведение работ в рамках полного цикла нормативной базы (от проведения архитектурного аудита до подачи заявки на сертификацию, до финализации результатов Протокола).",
    lang: lang
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      whiteSpace: 'pre-line'
    }
  }, /*#__PURE__*/React.createElement(L, {
    en: "Electively:\n- research into video-format stacks (GPAC, JPEG XL, libde265);\n- contributions to public bug trackers (AFL++, Node.js, CPython, Cppcheck, CCID, etc.);\n- development of automation tooling and wrappers around existing tools when their base functionality is insufficient.",
    ru: "Факультативно:\n- исследую стек видеоформатов (GPAC, JPEG XL, libde265);\n- контрибьючу в публичные баг-трекеры (AFL++, Node.js, CPython, Cppcheck, CCID и т.д.);\n- разрабатываю инструменты автоматизации и обёртки над готовыми инструментами в случае недостатка базового функционала.",
    lang: lang
  })))), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "experience"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "02"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "Experience",
    ru: "\u041E\u043F\u044B\u0442",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "timeline"
  }, /*#__PURE__*/React.createElement("article", {
    className: "timeline-item"
  }, /*#__PURE__*/React.createElement("div", {
    className: "timeline-marker"
  }), /*#__PURE__*/React.createElement("div", {
    className: "timeline-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "timeline-head"
  }, /*#__PURE__*/React.createElement("h3", null, "AppSec engineer"), /*#__PURE__*/React.createElement("span", {
    className: "timeline-date"
  }, "2023 \u2014 ", lang === "ru" ? "н/в" : "present")), /*#__PURE__*/React.createElement("p", {
    className: "timeline-org"
  }, "Aladdin R. D. \xB7 ", /*#__PURE__*/React.createElement(L, {
    en: "cert-grade SDLC / applicant side",
    ru: "\u0441\u0435\u0440\u0442\u0438\u0444\u0438\u0446\u0438\u0440\u0443\u0435\u043C\u044B\u0439 SDLC / \u0441\u0442\u043E\u0440\u043E\u043D\u0430 \u0437\u0430\u044F\u0432\u0438\u0442\u0435\u043B\u044F",
    lang: lang
  })), /*#__PURE__*/React.createElement("ul", {
    className: "timeline-points"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Primary security audit of products before regulator submission.",
    ru: "\u041F\u0435\u0440\u0432\u0438\u0447\u043D\u044B\u0439 \u0430\u0443\u0434\u0438\u0442 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u041E\u041E \u043F\u0435\u0440\u0435\u0434 \u043F\u0435\u0440\u0435\u0434\u0430\u0447\u0435\u0439 \u043D\u0430 \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F \u043F\u043E \u0412\u0423\u0438\u041D\u0414\u0412.",
    lang: lang
  })), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Own the continuity of the security group across all workstreams.",
    ru: "\u041E\u0431\u0435\u0441\u043F\u0435\u0447\u0435\u043D\u0438\u0435 \u043D\u0435\u043F\u0440\u0435\u0440\u044B\u0432\u043D\u043E\u0441\u0442\u0438 \u0440\u0430\u0431\u043E\u0442\u044B \u0433\u0440\u0443\u043F\u043F\u044B \u043F\u043E \u0432\u0441\u0435\u043C \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u044F\u043C.",
    lang: lang
  })), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Architectural-defect reviews of company products.",
    ru: "\u041E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0439 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432 \u043D\u0430 \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u0443\u0440\u043D\u044B\u0435 \u0434\u0435\u0444\u0435\u043A\u0442\u044B.",
    lang: lang
  })), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Audit of embedding and runtime behaviour of company software.",
    ru: "\u0410\u0443\u0434\u0438\u0442 \u043C\u0435\u0442\u043E\u0434\u043E\u0432 \u0432\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u043D\u0438\u044F \u0438 \u0444\u0443\u043D\u043A\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F \u041F\u041E \u043A\u043E\u043C\u043F\u0430\u043D\u0438\u0438.",
    lang: lang
  })), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Defect discovery, primary analysis, and lifecycle tracking.",
    ru: "\u0418\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0435, \u043F\u0435\u0440\u0432\u0438\u0447\u043D\u044B\u0439 \u0430\u043D\u0430\u043B\u0438\u0437 \u0438 \u0441\u043E\u043F\u0440\u043E\u0432\u043E\u0436\u0434\u0435\u043D\u0438\u0435 \u0434\u0435\u0444\u0435\u043A\u0442\u043E\u0432 \u043F\u043E \u0432\u0441\u0435\u043C\u0443 \u0436\u0438\u0437\u043D\u0435\u043D\u043D\u043E\u043C\u0443 \u0446\u0438\u043A\u043B\u0443.",
    lang: lang
  })), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(L, {
    en: "Design of product-security research processes (software / firmware / hardware-software complexes).",
    ru: "\u0412\u044B\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u043D\u0438\u0435 \u043F\u0440\u043E\u0446\u0435\u0441\u0441\u043E\u0432 \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432 (\u041F\u041E/\u0412\u041F\u041E/\u041F\u0410\u041A).",
    lang: lang
  }))))), /*#__PURE__*/React.createElement("article", {
    className: "timeline-item timeline-item--past"
  }, /*#__PURE__*/React.createElement("div", {
    className: "timeline-marker"
  }), /*#__PURE__*/React.createElement("div", {
    className: "timeline-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "timeline-head"
  }, /*#__PURE__*/React.createElement("h3", null, lang === "ru" ? "Сотрудник испытательной лаборатории" : "Testing-laboratory analyst"), /*#__PURE__*/React.createElement("span", {
    className: "timeline-date"
  }, "\u2014 2023")), /*#__PURE__*/React.createElement("p", {
    className: "timeline-org"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Government-regulator testing lab \xB7 product audit; assurance research; functional-test development",
    ru: "\u041F\u0440\u043E\u0434\u0443\u043A\u0442\u043E\u0432\u044B\u0439 \u0430\u0443\u0434\u0438\u0442 ; \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u044F \u0432 \u0440\u0430\u043C\u043A\u0430\u0445 \u0412\u0423\u0438\u041D\u0414\u0412 ; \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0430 \u0424\u0422",
    lang: lang
  })))))), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "skills"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "03"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "Skills",
    ru: "\u041D\u0430\u0432\u044B\u043A\u0438",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "skills-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "skill-card"
  }, /*#__PURE__*/React.createElement("p", {
    className: "skill-card-title"
  }, lang === "ru" ? "Фаззинг и DAST" : "Fuzzing & DAST"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "AFL++ (QEMU, LAF, CmpLog)"), /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "structure-aware мутаторы" : "structure-aware mutators"), /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "словари токенов" : "token dictionaries"), /*#__PURE__*/React.createElement("li", null, "libFuzzer, honggfuzz"))), /*#__PURE__*/React.createElement("div", {
    className: "skill-card"
  }, /*#__PURE__*/React.createElement("p", {
    className: "skill-card-title"
  }, lang === "ru" ? "Бинарники" : "Binary analysis"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "ELF internals / mitigations"), /*#__PURE__*/React.createElement("li", null, "Ghidra, radare2"), /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "LLM-ассистенты" : "LLM-assisted"), /*#__PURE__*/React.createElement("li", null, "APDU / smartcards"))), /*#__PURE__*/React.createElement("div", {
    className: "skill-card"
  }, /*#__PURE__*/React.createElement("p", {
    className: "skill-card-title"
  }, lang === "ru" ? "Сертификация" : "Certification"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "ФСТЭК · ВУиНДВ" : "Government regulator assurance"), /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "разработка инструментов" : "tooling development"), /*#__PURE__*/React.createElement("li", null, lang === "ru" ? "SBOM / контроль SCA" : "SBOM / SCA control"))), /*#__PURE__*/React.createElement("div", {
    className: "skill-card"
  }, /*#__PURE__*/React.createElement("p", {
    className: "skill-card-title"
  }, lang === "ru" ? "Языки / стек" : "Languages / stack"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "C / C++ (r/w)"), /*#__PURE__*/React.createElement("li", null, "Python (tooling)"), /*#__PURE__*/React.createElement("li", null, "Bash, CMake"), /*#__PURE__*/React.createElement("li", null, "Linux, QEMU"))))), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "contrib"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "04"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "Open-source contributions",
    ru: "\u041A\u043E\u043D\u0442\u0440\u0438\u0431\u044C\u044E\u0442\u0438\u043D\u0433",
    lang: lang
  }))), /*#__PURE__*/React.createElement("p", {
    className: "section-lead"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Public issues, patches, and hardening across security-sensitive projects.",
    ru: "\u041F\u0443\u0431\u043B\u0438\u0447\u043D\u044B\u0435 \u0440\u0435\u043F\u043E\u0440\u0442\u044B, \u043F\u0430\u0442\u0447\u0438 \u0438 \u0445\u0430\u0440\u0434\u043D\u0435\u043D\u0438\u043D\u0433 \u0432 \u0447\u0443\u0432\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0445 \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u0445.",
    lang: lang
  })), /*#__PURE__*/React.createElement("div", {
    className: "oss-grid"
  }, OSS_PROJECTS.map(p => /*#__PURE__*/React.createElement("a", {
    key: p.name,
    className: "oss-card",
    href: p.url,
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement("div", {
    className: "oss-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "oss-name"
  }, p.name), /*#__PURE__*/React.createElement("span", {
    className: "oss-arrow"
  }, "\u2197")), /*#__PURE__*/React.createElement("p", {
    className: "oss-desc"
  }, p.desc[lang]))))), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "cve-feed-link"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "05"), /*#__PURE__*/React.createElement("h2", null, "CVE RSS")), /*#__PURE__*/React.createElement("p", {
    className: "section-lead"
  }, lang === "ru" ? "\u041E\u0442\u0447\u0451\u0442\u044B \u043E CVE, PoC \u0438 \u0441\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u0432 \u043B\u0435\u043D\u0442\u0435 CVE RSS." : "Public CVE reports, proof-of-concept files and references in CVE RSS."), /*#__PURE__*/React.createElement("a", {
    className: "btn btn--primary",
    href: "/rss/"
  }, lang === "ru" ? "\u041E\u0442\u043A\u0440\u044B\u0442\u044C CVE RSS \u2192" : "Open CVE RSS \u2192")), /*#__PURE__*/React.createElement("section", {
    className: "section",
    id: "availability"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "06"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "Availability",
    ru: "\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E\u0441\u0442\u044C",
    lang: lang
  }))), /*#__PURE__*/React.createElement("div", {
    className: "availability-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "avail-ping"
  }, /*#__PURE__*/React.createElement("span", {
    className: "avail-dot"
  }), /*#__PURE__*/React.createElement("span", {
    className: "avail-ring"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "avail-title"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Open to contract engagements",
    ru: "\u041E\u0442\u043A\u0440\u044B\u0442 \u0434\u043B\u044F \u043A\u043E\u043D\u0442\u0440\u0430\u043A\u0442\u043D\u044B\u0445 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432",
    lang: lang
  })), /*#__PURE__*/React.createElement("p", {
    className: "avail-sub"
  }, /*#__PURE__*/React.createElement(L, {
    en: "AppSec reviews, fuzzing harness development, regulator cert-prep, structure-aware tooling.",
    ru: "AppSec-\u0430\u0443\u0434\u0438\u0442\u044B, \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0430 fuzzing harness'\u043E\u0432, \u043F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u043A\u0430 \u043A \u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u0438 (\u0412\u0423\u0438\u041D\u0414\u0412), structure-aware \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439.",
    lang: lang
  }))), /*#__PURE__*/React.createElement("button", {
    className: "btn btn--primary",
    onClick: copyEmail
  }, copied ? lang === 'ru' ? 'скопировано ✓' : 'copied ✓' : lang === 'ru' ? 'Связаться' : 'Get in touch'))));
}
function ReviewsPage({
  tweaks
}) {
  const lang = tweaks.lang;
  const [projectFilter, setProjectFilter] = useState("all");
  const projects = Array.from(new Set(REVIEWS.map(r => r.project)));
  const shown = REVIEWS.filter(r => projectFilter === "all" || r.project === projectFilter);
  return /*#__PURE__*/React.createElement("div", {
    className: "page"
  }, /*#__PURE__*/React.createElement("header", {
    className: "hero hero--narrow"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-grid",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "hero-body"
  }, /*#__PURE__*/React.createElement("p", {
    className: "hero-eyebrow"
  }, lang === "ru" ? "Обзоры · методология" : "Reviews · methodology"), /*#__PURE__*/React.createElement("h1", {
    className: "hero-title"
  }, "Reviews"), /*#__PURE__*/React.createElement("p", {
    className: "hero-lead"
  }, /*#__PURE__*/React.createElement(L, {
    en: "Write-ups of found bugs, test reports, and brief methodology notes - what doesn't fit the standard format [page in development].",
    ru: "\u0420\u0430\u0437\u0431\u043E\u0440\u044B \u043D\u0430\u0439\u0434\u0435\u043D\u043D\u044B\u0445 \u0431\u0430\u0433\u043E\u0432, \u0442\u0435\u0441\u0442-\u043E\u0442\u0447\u0451\u0442\u044B \u0438 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0435 \u043C\u0435\u0442\u043E\u0434\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0437\u0430\u043C\u0435\u0442\u043A\u0438 - \u0432\u0441\u0451, \u0447\u0442\u043E \u043D\u0435 \u0432\u043B\u0435\u0437\u0430\u0435\u0442 \u0432 \u0441\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442 [\u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u0432 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0435].",
    lang: lang
  })))), /*#__PURE__*/React.createElement("section", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-kicker"
  }, "01"), /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement(L, {
    en: "All entries",
    ru: "\u0412\u0441\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B",
    lang: lang
  })), /*#__PURE__*/React.createElement("span", {
    className: "section-badge"
  }, REVIEWS.length)), /*#__PURE__*/React.createElement("div", {
    className: "bdu-filters",
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: `filter-chip ${projectFilter === 'all' ? 'is-active' : ''}`,
    onClick: () => setProjectFilter('all')
  }, lang === 'ru' ? 'все' : 'all'), projects.map(p => /*#__PURE__*/React.createElement("button", {
    key: p,
    className: `filter-chip ${projectFilter === p ? 'is-active' : ''}`,
    onClick: () => setProjectFilter(p)
  }, p))), /*#__PURE__*/React.createElement("div", {
    className: "review-list"
  }, shown.map(r => /*#__PURE__*/React.createElement("a", {
    key: r.slug,
    className: "review-card",
    href: `/reviews/${r.slug}.html`
  }, /*#__PURE__*/React.createElement("div", {
    className: "review-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "review-date"
  }, r.date), /*#__PURE__*/React.createElement("span", {
    className: "review-read"
  }, r.readMin, " ", lang === 'ru' ? 'мин' : 'min'), /*#__PURE__*/React.createElement("span", {
    className: "review-project"
  }, r.project)), /*#__PURE__*/React.createElement("h3", {
    className: "review-title"
  }, r.title[lang]), /*#__PURE__*/React.createElement("p", {
    className: "review-abstract"
  }, r.abstract[lang]), /*#__PURE__*/React.createElement("div", {
    className: "review-foot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "review-tags"
  }, r.tags.map(t => /*#__PURE__*/React.createElement("span", {
    key: t,
    className: "review-tag"
  }, "#", t))), /*#__PURE__*/React.createElement("span", {
    className: "review-more"
  }, lang === 'ru' ? 'читать' : 'read', " \u2192")))))));
}
function ToolsPage() {
  return React.createElement("div", {
    className: "page tools-placeholder"
  }, React.createElement("img", {
    src: "/assets/logo.png",
    alt: "The page has been removed",
    width: 1254,
    height: 1254,
    decoding: "async"
  }));
}
function RssPage({ tweaks }) {
  return React.createElement(CveFeed.Page, { tweaks });
}

// ---------- Tweaks panel ----------
function TweaksPanel({
  tweaks,
  setTweaks,
  open,
  setOpen,
  available
}) {
  if (!available) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: `tweaks ${open ? 'is-open' : ''}`
  }, /*#__PURE__*/React.createElement("button", {
    className: "tweaks-toggle",
    onClick: () => setOpen(v => !v),
    "aria-label": "tweaks"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    width: "16",
    height: "16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "3"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M19 12l2 0M3 12l2 0M12 3l0 2M12 19l0 2M17.5 6.5l1.4 -1.4M5.1 18.9l1.4 -1.4M17.5 17.5l1.4 1.4M5.1 5.1l1.4 1.4"
  })), /*#__PURE__*/React.createElement("span", null, "Tweaks")), open && /*#__PURE__*/React.createElement("div", {
    className: "tweaks-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tweaks-field"
  }, /*#__PURE__*/React.createElement("label", null, "Typography"), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-seg"
  }, ["serif-sans", "all-sans", "mono-accent"].map(v => /*#__PURE__*/React.createElement("button", {
    key: v,
    className: tweaks.typography === v ? 'is-active' : '',
    onClick: () => setTweaks(t => ({
      ...t,
      typography: v
    }))
  }, v === "serif-sans" ? "Serif + Sans" : v === "all-sans" ? "All Sans" : "Mono accent")))), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-field"
  }, /*#__PURE__*/React.createElement("label", null, "Palette"), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-seg"
  }, ["cream", "paper", "dark"].map(v => /*#__PURE__*/React.createElement("button", {
    key: v,
    className: tweaks.palette === v ? 'is-active' : '',
    onClick: () => setTweaks(t => ({
      ...t,
      palette: v
    }))
  }, v)))), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-field"
  }, /*#__PURE__*/React.createElement("label", null, "Density"), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-seg"
  }, ["compact", "comfortable", "spacious"].map(v => /*#__PURE__*/React.createElement("button", {
    key: v,
    className: tweaks.density === v ? 'is-active' : '',
    onClick: () => setTweaks(t => ({
      ...t,
      density: v
    }))
  }, v)))), /*#__PURE__*/React.createElement("div", {
    className: "tweaks-field"
  }, /*#__PURE__*/React.createElement("label", null, "Decor intensity ", /*#__PURE__*/React.createElement("span", {
    className: "tweaks-value"
  }, tweaks.decor, "%")), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "0",
    max: "100",
    step: "5",
    value: tweaks.decor,
    onChange: e => setTweaks(t => ({
      ...t,
      decor: Number(e.target.value)
    }))
  })), /*#__PURE__*/React.createElement("p", {
    className: "tweaks-note"
  }, "Typography, palette & density are the \"sliders\" the user asked for. Decor controls the engineering-grid / glitch layer.")));
}

// ---------- App root ----------
function App() {
  const [tweaks, setTweaks] = useTweaks();
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    if (PAGES.some(p => p.id === hash)) return hash;
    return /^\/rss\/(?:index\.html)?$/.test(window.location.pathname) ? "rss" : "home";
  });
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const [tweaksAvailable, setTweaksAvailable] = useState(false);
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace("#", "");
      if (PAGES.find(p => p.id === h)) setPage(h);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    window.location.hash = page;
    document.title = page === "rss" ? "CVE RSS — @sigdevel" : "@sigdevel — Alexander Shvedov · SDLC / DAST";
    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }, [page]);

  // Tweaks protocol
  useEffect(() => {
    const onMsg = e => {
      if (e.data?.type === '__activate_edit_mode') {
        setTweaksAvailable(true);
        setTweaksOpen(true);
      }
      if (e.data?.type === '__deactivate_edit_mode') {
        setTweaksAvailable(false);
        setTweaksOpen(false);
      }
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({
      type: '__edit_mode_available'
    }, '*');
    return () => window.removeEventListener("message", onMsg);
  }, []);
  useEffect(() => {
    window.parent.postMessage({
      type: '__edit_mode_set_keys',
      edits: tweaks
    }, '*');
  }, [tweaks]);
  let pageEl = null;
  if (page === "home") pageEl = /*#__PURE__*/React.createElement(HomePage, {
    tweaks: tweaks,
    setPage: setPage
  });else if (page === "cv") pageEl = /*#__PURE__*/React.createElement(CvPage, {
    tweaks: tweaks
  });else if (page === "reviews") pageEl = /*#__PURE__*/React.createElement(ReviewsPage, {
    tweaks: tweaks
  });else if (page === "tools") pageEl = /*#__PURE__*/React.createElement(ToolsPage, {
    tweaks: tweaks
  });else if (page === "rss") pageEl = /*#__PURE__*/React.createElement(RssPage, {
    tweaks: tweaks
  });
  return /*#__PURE__*/React.createElement("div", {
    className: "layout",
    "data-screen-label": page
  }, /*#__PURE__*/React.createElement(SidebarNav, {
    page: page,
    setPage: setPage,
    tweaks: tweaks,
    setTweaks: setTweaks
  }), /*#__PURE__*/React.createElement("main", {
    className: "content"
  }, pageEl, /*#__PURE__*/React.createElement("footer", {
    className: "footer"
  }, /*#__PURE__*/React.createElement("p", null, "\xA9 2025\u20132026 \xB7 @sigdevel \xB7 ", /*#__PURE__*/React.createElement("span", {
    className: "footer-muted"
  }, "SDLC \xB7 DAST \xB7 AppSec")))), /*#__PURE__*/React.createElement(TweaksPanel, {
    tweaks: tweaks,
    setTweaks: setTweaks,
    open: tweaksOpen,
    setOpen: setTweaksOpen,
    available: tweaksAvailable
  }));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
