(function () {
  // Sécurité : ne jamais toucher à l'admin ni au dossier jeu/
  const path = window.location.pathname || "";
  if (
    /\/admin(\.html)?$/i.test(path) ||
    /(^|\/)jeu(\/|$)/i.test(path) ||
    window.__ADMIN_PAGE__
  ) {
    return;
  }

  const STORAGE_KEY = "bscompany_lang";
  const DEFAULT_LANG = "fr";
  const SUPPORTED_LANGS = ["fr", "en", "ln", "kg"];

  const FR_TO_LANGS = {
    // Titres & navigation
    "BSCompany — Partagez votre bulle": {
      en: "BSCompany — Share your bubble",
      ln: "BSCompany — Kabola bulle na yo",
      kg: "BSCompany — Kabula bulle ya nge"
    },
    "À propos de BSCompany — Partagez votre bulle": {
      en: "About BSCompany — Share your bubble",
      ln: "Ntina ya BSCompany — Kabola bulle na yo",
      kg: "Mambu ma BSCompany — Kabula bulle ya nge"
    },
    "KAZESH — BSCompany": {
      en: "KAZESH — BSCompany",
      ln: "KAZESH — BSCompany",
      kg: "KAZESH — BSCompany"
    },
    "Lecture — BSCompany": {
      en: "Reading — BSCompany",
      ln: "Botangi — BSCompany",
      kg: "Lutangu — BSCompany"
    },
    "Partagez votre bulle": {
      en: "Share your bubble",
      ln: "Kabola bulle na yo",
      kg: "Kabula bulle ya nge"
    },
    "PARTAGEZ VOTRE BULLE": {
      en: "SHARE YOUR BUBBLE",
      ln: "KABOLA BULLE NA YO",
      kg: "KABULA BULLE YA NGE"
    },
    "Accueil": {
      en: "Home",
      ln: "Ebandeli",
      kg: "Luyantiku"
    },
    "Romans": {
      en: "Novels",
      ln: "Bamasolo",
      kg: "Bamasolo"
    },
    "À propos de nous": {
      en: "About us",
      ln: "Na tina na biso",
      kg: "Mu mambu ma beto"
    },
    "Nous suivre": {
      en: "Follow us",
      ln: "Landa biso",
      kg: "Landa beto"
    },

    // États & actions courants
    "Chargement...": {
      en: "Loading...",
      ln: "Ezali kokota...",
      kg: "Kukota kele..."
    },
    "Chargement…": {
      en: "Loading…",
      ln: "Ezali kokota…",
      kg: "Kukota kele…"
    },
    "Chargement des romans...": {
      en: "Loading novels...",
      ln: "Kokota ya bamasolo...",
      kg: "Kukota ya bamasolo..."
    },
    "Chargement des KAZESH...": {
      en: "Loading KAZESH...",
      ln: "Kokota ya KAZESH...",
      kg: "Kukota ya KAZESH..."
    },
    "Retour à l'accueil": {
      en: "Back to home",
      ln: "Zonga na ebandeli",
      kg: "Vutuka ku luyantiku"
    },
    "← Retour à l'accueil": {
      en: "← Back to home",
      ln: "← Zonga na ebandeli",
      kg: "← Vutuka ku luyantiku"
    },
    "Retour à l'œuvre": {
      en: "Back to series",
      ln: "Zonga na mosala",
      kg: "Vutuka ku kisalu"
    },
    "Tous les genres": {
      en: "All genres",
      ln: "Lolenge nyonso",
      kg: "Mitindu mionso"
    },
    "Plus récents": {
      en: "Most recent",
      ln: "Ya sika koleka",
      kg: "Ya mpa kuluta"
    },
    "Plus populaires": {
      en: "Most popular",
      ln: "Oyo balingi mingi",
      kg: "Iyo ya kuzolwa mingi"
    },
    "Voir tout ›": {
      en: "See all ›",
      ln: "Tala nyonso ›",
      kg: "Tala yonso ›"
    },
    "Commencer la lecture": {
      en: "Start reading",
      ln: "Banda kotanga",
      kg: "Yantika kutanga"
    },
    "À la une": {
      en: "Featured",
      ln: "Ya liboso",
      kg: "Ya ntete"
    },
    "À l'instant": {
      en: "Just now",
      ln: "Sika oyo",
      kg: "Bubu yayi"
    },
    "Terminé": {
      en: "Completed",
      ln: "Esili",
      kg: "Imene"
    },

    // Accueil (index.html)
    "Découvrez des histoires": {
      en: "Discover stories",
      ln: "Mona masolo",
      kg: "Mona masolo"
    },
    "qui vous transportent": {
      en: "that carry you away",
      ln: "oyo ekomema yo mosika",
      kg: "ina ke nata nge ntama"
    },
    "KAZESH, webnovels, romans... Des récits uniques, créés pour vous faire voyager.": {
      en: "KAZESH, webnovels, novels... Unique stories crafted to take you on a journey.",
      ln: "KAZESH, webnovels, bamasolo... Masolo ya sika mpo na kotambwisa yo.",
      kg: "KAZESH, webnovels, bamasolo... Masolo ya mbote sambu na kutambusa nge."
    },
    "Sorties": {
      en: "Recent",
      ln: "Kobima",
      kg: "Kubasika"
    },
    "récentes": {
      en: "releases",
      ln: "ya sika",
      kg: "ya mpa"
    },
    "Les dernières mises à jour de nos histoires": {
      en: "The latest updates from our stories",
      ln: "Sango ya sika ya masolo na biso",
      kg: "Nsangu ya mpa ya masolo ya beto"
    },
    "Des histoires originales": {
      en: "Original stories",
      ln: "Masolo ya solosolo",
      kg: "Masolo ya kieleka"
    },
    "Des récits exclusifs créés par des auteurs passionnés.": {
      en: "Exclusive stories created by passionate authors.",
      ln: "Masolo ya sipesiale oyo bakomi balingi mingi.",
      kg: "Masolo ya sipesiale yina bankomi ke zolaka mingi."
    },
    "Lecture sécurisée": {
      en: "Smooth reading",
      ln: "Botangi ya malamu",
      kg: "Lutangu ya mbote"
    },
    "Une expérience fluide et sans interruption.": {
      en: "A seamless experience with zero interruptions.",
      ln: "Kotanga kozanga kokatana.",
      kg: "Kutanga kukonda kukatuka."
    },
    "Communauté engagée": {
      en: "Engaged community",
      ln: "Lingomba ya molende",
      kg: "Kimvuka ya kikesa"
    },
    "Partagez, commentez et échangez avec d'autres fans.": {
      en: "Share, comment, and chat with other fans.",
      ln: "Kabola, pesa makanisi mpe solola na baninga.",
      kg: "Kabula, pesa mabanza mpe solula ti banduku."
    },
    "Disponible partout": {
      en: "Available everywhere",
      ln: "Ezwamaka bisika nyonso",
      kg: "Ke monanaka bisika yonso"
    },
    "Lisez vos histoires préférées où que vous soyez.": {
      en: "Read your favorite stories wherever you are.",
      ln: "Tanga masolo oyo olingi epai nyonso ozali.",
      kg: "Tanga masolo yina nge ke zolaka konso kisika nge kele."
    },
    "Rejoignez l'univers": {
      en: "Join the universe",
      ln: "Kota na mokili na biso",
      kg: "Kota na nsi ya beto"
    },
    "Ne manquez aucune sortie et faites partie de l'aventure.": {
      en: "Never miss a release and become part of the adventure.",
      ln: "Kobungisa kobima moko te mpe zala na biso.",
      kg: "Kukonda kubasika mosi ve mpe vanda ti beto."
    },
    "Nous rejoindre sur Discorde": {
      en: "Join us on Discord",
      ln: "Kangana na biso na Discord",
      kg: "Vukana ti beto na Discord"
    },

    // Romans & KAZESH
    "Nos": {
      en: "Our",
      ln: "Ya biso",
      kg: "Ya beto"
    },
    "romans": {
      en: "novels",
      ln: "bamasolo",
      kg: "bamasolo"
    },
    "Découvrez toutes les histoires disponibles sur BSCompany.": {
      en: "Discover all the stories available on BSCompany.",
      ln: "Mona masolo nyonso oyo ezali na BSCompany.",
      kg: "Mona masolo yonso yina kele na BSCompany."
    },
    "Découvrez toutes les histoires illustrées disponibles sur BSCompany.": {
      en: "Discover all the illustrated stories available on BSCompany.",
      ln: "Mona masolo nyonso ya bilili oyo ezali na BSCompany.",
      kg: "Mona masolo yonso ya bifwanisu yina kele na BSCompany."
    },

    // Série & Chapitre
    "Liste des": {
      en: "Chapter",
      ln: "Molongo ya",
      kg: "Ndonga ya"
    },
    "chapitres": {
      en: "list",
      ln: "bakapu",
      kg: "bakapu"
    },
    "Préparation de votre lecture...": {
      en: "Preparing your reading session...",
      ln: "Kobongisa botangi na yo...",
      kg: "Kubongisa lutangu ya nge..."
    },
    "Chapitre introuvable": {
      en: "Chapter not found",
      ln: "Kapu emonanaki te",
      kg: "Kapu me monana ve"
    },
    "Impossible de charger ce chapitre.": {
      en: "Unable to load this chapter.",
      ln: "Ekoki kokota kapu oyo te.",
      kg: "Lenda kota kapu yayi ve."
    },
    "Chapitre": {
      en: "Chapter",
      ln: "Kapu",
      kg: "Kapu"
    },
    "— Fin du chapitre —": {
      en: "— End of chapter —",
      ln: "— Nsuka ya kapu —",
      kg: "— Nsuka ya kapu —"
    },
    "Précédent": {
      en: "Previous",
      ln: "Oyo eleki",
      kg: "Iyo me luta"
    },
    "Chapitre précédent": {
      en: "Previous chapter",
      ln: "Kapu oyo eleki",
      kg: "Kapu iyo me luta"
    },
    "Suivant": {
      en: "Next",
      ln: "Oyo elandi",
      kg: "Iyo ke landa"
    },
    "Chapitre suivant": {
      en: "Next chapter",
      ln: "Kapu oyo elandi",
      kg: "Kapu iyo ke landa"
    },
    "vues": {
      en: "views",
      ln: "botali",
      kg: "batalu"
    },
    "commentaires": {
      en: "comments",
      ln: "makanisi",
      kg: "makanisi"
    },
    "Ambiance": {
      en: "Ambience",
      ln: "Mongongo",
      kg: "Mwinda"
    },

    // À propos (a-propos.html)
    "Bienvenue dans notre bulle": {
      en: "Welcome to our bubble",
      ln: "Boyei malamu na bulle na biso",
      kg: "Mbote na bulle ya beto"
    },
    "Nous sommes": {
      en: "We are",
      ln: "Biso tozali",
      kg: "Beto kele"
    },
    "Un studio qui rassemble des auteurs et des créateurs autour d'une même envie : donner une place aux histoires qui méritent d'être racontées.": {
      en: "A studio bringing together authors and creators around one goal: giving a voice to stories worth telling.",
      ln: "Studio oyo esangisi bakomi mpo na kopesa esika na masolo oyo esengeli koyebana.",
      kg: "Studio yina ke vukisa bankomi sambu na kupesa kisika na masolo yina fwete telama."
    },
    "💬 Rejoindre notre Discord": {
      en: "💬 Join our Discord",
      ln: "💬 Kangana na Discord na biso",
      kg: "💬 Vukana ti Discord ya beto"
    },
    "🫧 Notre chaîne WhatsApp": {
      en: "🫧 Our WhatsApp channel",
      ln: "🫧 Chaîne na biso ya WhatsApp",
      kg: "🫧 Chaîne ya beto ya WhatsApp"
    },
    "Des auteurs": {
      en: "Authors",
      ln: "Bakomi",
      kg: "Bankomi"
    },
    "Des histoires": {
      en: "Stories",
      ln: "Masolo",
      kg: "Masolo"
    },
    "Des projets": {
      en: "Projects",
      ln: "Misala",
      kg: "Bisalu"
    },
    "Le jour où l'aventure BSCompany a commencé.": {
      en: "The day the BSCompany adventure began.",
      ln: "Mokolo mobembo ya BSCompany ebandaki.",
      kg: "Kilumbu nzietolo ya BSCompany yantikaka."
    },
    "Notre histoire": {
      en: "Our story",
      ln: "Lisolo na biso",
      kg: "Disolo ya beto"
    },
    "Une petite bulle devenue un univers.": {
      en: "A small bubble turned into a universe.",
      ln: "Bulle moke ekomi mokili monene.",
      kg: "Bulle ya fioti me kuma nsi ya nene."
    },
    "BSCompany existe depuis le 24 décembre 2025.": {
      en: "BSCompany has existed since December 24, 2025.",
      ln: "BSCompany ezali banda 24 sanza ya zomi na mibale 2025.",
      kg: "BSCompany kele banda 24 ngonda ya kumi na zole 2025."
    },
    "Depuis sa création, le studio s'est construit autour d'une idée simple : permettre à des créateurs de faire découvrir leurs histoires et leurs univers.": {
      en: "Since day one, the studio has been built around a simple idea: helping creators share their stories and worlds.",
      ln: "Banda ebandeli, studio esalemi mpo na kosalisa bakomi bamonisa masolo na bango.",
      kg: "Banda luyantiku, studio me salama sambu na kusadisa bankomi kumonisa masolo ya bo."
    },
    "Aujourd'hui, BSCompany réunit de nombreux auteurs et propose différents projets, activités et événements autour de la création et du partage.": {
      en: "Today, BSCompany brings together many authors and offers projects, activities, and events around creation and sharing.",
      ln: "Lelo, BSCompany esangisi bakomi mingi mpe epesi misala mpe makambo ya kokabola.",
      kg: "Bubu, BSCompany me vukisa bankomi mingi mpe ke pesa bisalu mpe mambu ya kukabula."
    },
    "Nos racines sont africaines, mais notre porte est ouverte. Les histoires peuvent venir de partout et toucher tout le monde.": {
      en: "Our roots are African, yet our doors are open. Stories can come from anywhere and reach everyone.",
      ln: "Misisa na biso ezali ya Afrika, kasi ekuke efungwami mpo na bato nyonso.",
      kg: "Misi ya beto kele ya Afrika, kansi kielo kele ya kukanguka sambu na bantu yonso."
    },
    "Notre univers": {
      en: "Our universe",
      ln: "Mokili na biso",
      kg: "Nsi ya beto"
    },
    "Plus qu'un studio, une bulle pour les créateurs.": {
      en: "More than a studio, a bubble for creators.",
      ln: "Koleka studio, bulle mpo na bakomi.",
      kg: "Kuluta studio, bulle sambu na bankomi."
    },
    "BSCompany donne de la visibilité aux histoires et crée des espaces où auteurs et lecteurs peuvent se retrouver.": {
      en: "BSCompany gives visibility to stories and creates spaces where authors and readers can connect.",
      ln: "BSCompany epesi lokumu na masolo mpe esali bisika mpo na bakomi mpe batangi.",
      kg: "BSCompany ke pesa nkembo na masolo mpe me sala bisika sambu na bankomi mpe batangi."
    },
    "Les auteurs": {
      en: "Authors",
      ln: "Bakomi",
      kg: "Bankomi"
    },
    "Nous donnons aux auteurs la possibilité de présenter leurs histoires, leurs univers et leurs projets à notre communauté.": {
      en: "We give authors the opportunity to showcase their stories, worlds, and projects to our community.",
      ln: "Topesi bakomi nzela ya kolakisa masolo na bango na lingomba na biso.",
      kg: "Beto me pesa bankomi nzila ya kumonisa masolo ya bo na kimvuka ya beto."
    },
    "Les histoires": {
      en: "Stories",
      ln: "Masolo",
      kg: "Masolo"
    },
    "Romans, KAZESH et différents projets créatifs trouvent leur place dans notre catalogue et dans l'univers BSCompany.": {
      en: "Novels, KAZESH, and creative projects all find their place in our catalog and the BSCompany universe.",
      ln: "Bamasolo, KAZESH mpe misala ya sika ezali na esika na yango na BSCompany.",
      kg: "Bamasolo, KAZESH mpe bisalu ya mpa kele na kisika ya bo na BSCompany."
    },
    "Les événements": {
      en: "Events",
      ln: "Makambo",
      kg: "Mambu"
    },
    "Le studio organise également des événements et différentes activités pour faire vivre sa communauté.": {
      en: "The studio also organizes events and activities to keep the community thriving.",
      ln: "Studio ebongisi mpe makambo ndenge na ndenge mpo na lingomba.",
      kg: "Studio me bongisa mpe mambu ya mutindu na mutindu sambu na kimvuka."
    },
    "Concours BSCompany": {
      en: "BSCompany Contest",
      ln: "Momekano ya BSCompany",
      kg: "Nsadukulu ya BSCompany"
    },
    "Bienvenue dans": {
      en: "Welcome to",
      ln: "Boyei malamu na",
      kg: "Mbote na"
    },
    "Bull Art est un concours qui permet aux auteurs de se mettre en avant en proposant leur histoire. Une façon de faire découvrir de nouveaux univers et de donner une place aux créateurs.": {
      en: "Bull Art is a contest allowing authors to stand out by submitting their story. A way to discover new worlds and give creators a spotlight.",
      ln: "Bull Art ezali momekano oyo epesi bakomi nzela ya komonisa lisolo na bango.",
      kg: "Bull Art kele nsadukulu yina ke pesa bankomi nzila ya kumonisa disolo ya bo."
    },
    "Notre communauté": {
      en: "Our community",
      ln: "Lingomba na biso",
      kg: "Kimvuka ya beto"
    },
    "Retrouvez BSCompany au-delà du site.": {
      en: "Find BSCompany beyond the website.",
      ln: "Kuta BSCompany ata na libanda ya site.",
      kg: "Kuta BSCompany ata na nganda ya site."
    },
    "Notre communauté évolue également sur plusieurs plateformes. Rejoins-nous là où tu préfères suivre notre actualité, discuter et découvrir nos projets.": {
      en: "Our community also grows across several platforms. Join us wherever you prefer to follow news, chat, and explore our projects.",
      ln: "Lingomba na biso ezali mpe na bisika mingi. Landa biso epai olingi.",
      kg: "Kimvuka ya beto kele mpe na bisika mingi. Landa beto kisika nge ke zola."
    },
    "Discord": {
      en: "Discord",
      ln: "Discord",
      kg: "Discord"
    },
    "Notre espace communautaire pour échanger, discuter autour des créations et rester au plus près de la communauté BSCompany.": {
      en: "Our community hub to chat, discuss creations, and stay close to the BSCompany community.",
      ln: "Esika na biso ya kosolola mpe kozala pene na BSCompany.",
      kg: "Kisika ya beto ya kusolula mpe kuvanda pene ti BSCompany."
    },
    "Rejoindre Discord →": {
      en: "Join Discord →",
      ln: "Kangana na Discord →",
      kg: "Vukana ti Discord →"
    },
    "TikTok": {
      en: "TikTok",
      ln: "TikTok",
      kg: "TikTok"
    },
    "Retrouvez BSCompany sur TikTok pour découvrir notre présence sur la plateforme et suivre nos contenus.": {
      en: "Find BSCompany on TikTok to discover our presence on the platform and follow our content.",
      ln: "Kuta BSCompany na TikTok mpo na kolanda makambo na biso.",
      kg: "Kuta BSCompany na TikTok sambu na kulanda mambu ya beto."
    },
    "Voir notre TikTok →": {
      en: "See our TikTok →",
      ln: "Tala TikTok na biso →",
      kg: "Tala TikTok ya beto →"
    },
    "WhatsApp": {
      en: "WhatsApp",
      ln: "WhatsApp",
      kg: "WhatsApp"
    },
    "Notre chaîne officielle pour suivre les actualités et les publications de BSCompany.": {
      en: "Our official channel to follow BSCompany news and releases.",
      ln: "Chaîne na biso ya sika mpo na kolanda BSCompany.",
      kg: "Chaîne ya beto ya mpa sambu na kulanda BSCompany."
    },
    "Suivre la chaîne →": {
      en: "Follow channel →",
      ln: "Landa chaîne →",
      kg: "Landa chaîne →"
    },
    "Partagez votre bulle. 🫧": {
      en: "Share your bubble. 🫧",
      ln: "Kabola bulle na yo. 🫧",
      kg: "Kabula bulle ya nge. 🫧"
    },
    "Découvrez nos histoires, rejoignez notre communauté et entrez dans l'univers BSCompany.": {
      en: "Discover our stories, join our community, and step into the BSCompany universe.",
      ln: "Mona masolo na biso, sangana na biso mpe kota na BSCompany.",
      kg: "Mona masolo ya beto, vukana ti beto mpe kota na BSCompany."
    },
    "📚 Découvrir nos romans": {
      en: "📚 Discover our novels",
      ln: "📚 Mona bamasolo na biso",
      kg: "📚 Mona bamasolo ya beto"
    },
    "🎨 Découvrir les KAZESH": {
      en: "🎨 Discover KAZESH",
      ln: "🎨 Mona KAZESH",
      kg: "🎨 Mona KAZESH"
    }
  };

  const PHRASE_TO_FR = {};
  for (const [fr, langs] of Object.entries(FR_TO_LANGS)) {
    PHRASE_TO_FR[fr] = fr;
    for (const val of Object.values(langs)) {
      if (val && !PHRASE_TO_FR[val]) {
        PHRASE_TO_FR[val] = fr;
      }
    }
  }

  let isConnected = false;
  let currentLang = DEFAULT_LANG;
  let observer = null;

  function sanitizeLang(code) {
    return SUPPORTED_LANGS.includes(code) ? code : DEFAULT_LANG;
  }

  function hasSupabaseSessionInStorage() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("sb-") && k.endsWith("-auth-token")) {
          const raw = localStorage.getItem(k);
          if (raw && raw.includes("access_token")) return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function translatePhrase(raw) {
    const normalized = raw.replace(/\s+/g, " ").trim();
    if (!normalized) return raw;

    const frBase = PHRASE_TO_FR[normalized];
    if (!frBase) return raw;

    const effectiveLang = isConnected ? currentLang : DEFAULT_LANG;
    const translated =
      effectiveLang === "fr"
        ? frBase
        : (FR_TO_LANGS[frBase] && FR_TO_LANGS[frBase][effectiveLang]) || frBase;

    const leadMatch = raw.match(/^\s*/);
    const trailMatch = raw.match(/\s*$/);
    return `${leadMatch ? leadMatch[0] : ""}${translated}${trailMatch ? trailMatch[0] : ""}`;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== Node.TEXT_NODE) return;
    const parent = node.parentElement;
    if (!parent) return;
    const tag = parent.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") {
      return;
    }
    const next = translatePhrase(node.nodeValue || "");
    if (next !== node.nodeValue) {
      node.nodeValue = next;
    }
  }

  function translateTree(root = document.body) {
    if (!root) return;
    const effectiveLang = isConnected ? currentLang : DEFAULT_LANG;
    document.documentElement.lang = effectiveLang;

    const nextTitle = translatePhrase(document.title || "");
    if (nextTitle !== document.title) {
      document.title = nextTitle;
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let current;
    while ((current = walker.nextNode())) {
      translateTextNode(current);
    }

    root.querySelectorAll("[placeholder], [title], [aria-label]").forEach((el) => {
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const val = el.getAttribute(attr);
        if (val) {
          const nextVal = translatePhrase(val);
          if (nextVal !== val) el.setAttribute(attr, nextVal);
        }
      }
    });
  }

  function removeLanguageBar() {
    document.getElementById("bs-i18n-bar")?.remove();
  }

  function mountLanguageBar() {
    if (!isConnected) {
      removeLanguageBar();
      return;
    }
    if (!document.body || document.getElementById("bs-i18n-bar")) return;

    const bar = document.createElement("div");
    bar.id = "bs-i18n-bar";
    bar.style.cssText = [
      "position:fixed",
      "right:12px",
      "bottom:12px",
      "z-index:9999",
      "display:flex",
      "gap:6px",
      "padding:6px",
      "border-radius:999px",
      "background:rgba(15,15,20,0.88)",
      "backdrop-filter:blur(8px)",
      "box-shadow:0 6px 20px rgba(0,0,0,0.25)"
    ].join(";");

    const labels = [
      { code: "fr", text: "FR" },
      { code: "en", text: "EN" },
      { code: "ln", text: "Lingala" },
      { code: "kg", text: "Kinkongo" }
    ];

    labels.forEach(({ code, text }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = text;
      btn.setAttribute("data-i18n-lang", code);
      btn.style.cssText = [
        "border:none",
        "border-radius:999px",
        "padding:6px 10px",
        "font-size:12px",
        "font-weight:600",
        "cursor:pointer",
        "background:transparent",
        "color:#fff"
      ].join(";");
      btn.addEventListener("click", () => setLang(code));
      bar.appendChild(btn);
    });

    const syncButtons = () => {
      bar.querySelectorAll("button").forEach((b) => {
        const active = b.getAttribute("data-i18n-lang") === currentLang;
        b.style.background = active ? "#ffffff" : "transparent";
        b.style.color = active ? "#111116" : "#ffffff";
      });
    };

    window.addEventListener("bscompany:langchange", syncButtons);
    syncButtons();
    document.body.appendChild(bar);
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver((mutations) => {
      observer.disconnect();
      try {
        for (const m of mutations) {
          if (m.type === "characterData") {
            translateTextNode(m.target);
          } else if (m.type === "childList") {
            m.addedNodes.forEach((n) => {
              if (n.nodeType === Node.TEXT_NODE) {
                translateTextNode(n);
              } else if (n.nodeType === Node.ELEMENT_NODE) {
                translateTree(n);
              }
            });
          }
        }
      } finally {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  function setLang(lang) {
    if (!isConnected) {
      currentLang = DEFAULT_LANG;
      translateTree(document.body);
      return;
    }
    currentLang = sanitizeLang(lang);
    try {
      localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}
    translateTree(document.body);
    window.dispatchEvent(new CustomEvent("bscompany:langchange", { detail: { lang: currentLang } }));
  }

  function setConnected(connected, lang = null) {
    isConnected = !!connected;
    if (!isConnected) {
      currentLang = DEFAULT_LANG;
      removeLanguageBar();
      translateTree(document.body);
      window.dispatchEvent(new CustomEvent("bscompany:langchange", { detail: { lang: currentLang } }));
      return;
    }

    let saved = DEFAULT_LANG;
    try {
      saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("bsa-lang") || DEFAULT_LANG;
    } catch (_) {}

    currentLang = sanitizeLang(lang || saved);
    try {
      localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}
    mountLanguageBar();
    translateTree(document.body);
    window.dispatchEvent(new CustomEvent("bscompany:langchange", { detail: { lang: currentLang } }));
  }

  function init() {
    isConnected = Boolean(window.BSAuth?.connecte) || hasSupabaseSessionInStorage();
    if (isConnected) {
      try {
        currentLang = sanitizeLang(
          localStorage.getItem(STORAGE_KEY) || localStorage.getItem("bsa-lang") || DEFAULT_LANG
        );
      } catch (_) {
        currentLang = DEFAULT_LANG;
      }
      mountLanguageBar();
    } else {
      currentLang = DEFAULT_LANG;
      removeLanguageBar();
    }
    translateTree(document.body);
    startObserver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.BS_I18N = {
    setLang,
    setConnected,
    getLang: () => (isConnected ? currentLang : DEFAULT_LANG),
    isConnected: () => isConnected,
    refresh: () => translateTree(document.body)
  };
})();
