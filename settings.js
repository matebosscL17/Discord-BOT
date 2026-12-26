// Itt szabadon átírhatod a bot színeit, szövegeit és kategóriáit.
// A tokent és az azonosítókat NE ide írd, azok a .env fájlba valók.
module.exports = {
  color: 0x5865f2,
  successColor: 0x57f287,
  warningColor: 0xfee75c,
  errorColor: 0xed4245,

  // Ide mennek a privát frissítések és a napló. A .env-ben a LOG_CHANNEL_ID felülírja.
  logChannelId: '1526919133227257926',

  // A szerver tulajdonosán kívül ezek a rangok használhatják a tulaj parancsokat.
  // Példa: ownerRoleIds: ['123456789012345678'],
  ownerRoleIds: [],

  // ===== Meghívás-követő =====
  invites: {
    enabled: true,
    // Ide írja ki, ki kit hívott meg. Ha üres, csak a naplóba kerül.
    channelId: '',
    // Ennél fiatalabb fiókkal belépők "gyanúsnak" számítanak, és nem számítanak bele a meghívásokba
    fakeAccountDays: 7,
    // Jutalomrangok: ennyi (érvényes) meghívás után jár a rang. Pl. { count: 5, roleId: '123...' }
    rewards: [],
  },

  // ===== Partnerrendszer =====
  partners: {
    enabled: true,
    // Ide kerülnek ki az elfogadott partnerek (szöveges csatorna: partnerkártya; fórum: a partner saját szövege)
    channelId: '',
    // Fórum csatorna (pl. 💰︱partners): elfogadás után a bot privátban elkéri a partner szöveget,
    // és ide rakja ki új bejegyzésként, a szerver képével. Ha üres, és a channelId fórum, azt használja.
    forumChannelId: '',
    // A mi partner szövegünk, amit a bot elküld a partnernek, hogy ő is kirakja.
    // Ha üres, a partner-szoveg.md fájl tartalmát küldi (a vezérlőpulton is átírható).
    ourText: '',
    // Ide jönnek az elbírálandó kérelmek. Ha üres, a napló csatornába.
    reviewChannelId: '',
    // Ezt a rangot kapja az elfogadott partner képviselője (nem kötelező)
    roleId: '',
    // Legalább ennyi tagja legyen a partnerszervernek (0 = nincs korlát)
    minMembers: 0,
  },

  // ===== Admin / moderátor jelentkezés =====
  applications: {
    enabled: true,
    // Ide mennek a kitöltött lapok (pl. #tgf-lapok). A bot zárttá teszi: csak a tulajok
    // és a viewerRoleIds rangok látják.
    channelId: '1582859720350371840', // #tgf-lapok
    // Ide írja ki az elfogadott jelentkezőket (pl. #Tgf-results). Ha üres, nem ír ki semmit.
    resultsChannelId: '',
    // Ezek a rangok is láthatják és elbírálhatják a lapokat (a tulajok mindig).
    // Discordon: /lapok-latja és /lapok-nem-latja
    viewerRoleIds: [],
    // Ebbe a kategóriába nyílnak a TGF csatornák. Ha üres: a lapok csatorna kategóriájába.
    tgfCategoryId: '',
    // Sikeres TGF után ezt a rangot kapja a jelentkező (nem kötelező)
    moderatorRoleId: '',
    adminRoleId: '',
    // Elutasítás után ennyi nap múlva jelentkezhet újra (0 = azonnal)
    cooldownDays: 7,
    // Időre szóló jelentkezés (magyar idő szerint). open: false = zárva.
    // from = mikor nyíljon, until = határidő, pl. '2026-12-31T20:00'. Üres = nincs.
    windows: {
      moderator: { open: true, from: '', until: '' },
      admin: { open: true, from: '', until: '' },
    },
  },

  // ===== Emeletek (szintrendszer) =====
  // XP chatelésért (percenként egyszer) és VC-ben töltött időért (ha legalább ketten vagytok).
  levels: {
    enabled: true,
    // Ide írja ki a szintlépéseket. Ha üres: oda, ahol a tag éppen írt.
    channelId: '',
    // Kiírja-e a szintlépéseket (false = csendben lépnek szintet)
    announce: true,
    // Ettől a szinttől „PENTHOUSE” a neve (alatta: Lobby, 1. emelet, 2. emelet...)
    penthouseLevel: 50,
    // Rangok szintenként, pl. [{ count: 10, roleId: '...' }] = 10. szinten jár. A vezérlőpulton állítható.
    rewards: [],
    // true = minden elért rangot megtart, false = csak a legmagasabbat
    stackRoles: true,
    // Ezekben a csatornákban nem jár XP (pl. bot-parancsok, spam)
    ignoredChannelIds: [],
  },

  // ===== Csapat-statisztika (/csapat-stat) =====
  team: {
    // Kik számítanak csapattagnak. Ha üres: a ticket support rang és a moderátor/admin rang.
    staffRoleIds: [],
  },

  // ===== Csapat online panel (/csapat-panel, /szolgalat) =====
  staffPanel: {
    enabled: true,
    // Ennyi óra után magától kilépteti a szolgálatból azt, aki elfelejtette
    autoOffHours: 8,
    // A nem elérhető csapattagoknál látszódjon-e, mikor írtak utoljára
    showLastSeen: true,
  },

  // ===== AFK (/afk) =====
  afk: { enabled: true },

  // ===== Születésnapok (/szulinap) =====
  birthdays: {
    enabled: true,
    // Ide köszönti fel a születésnaposokat. Ha üres, csak a rangot kapják meg.
    channelId: '',
    // Ezt a rangot kapják aznapra (nem kötelező)
    roleId: '',
    // Hány órakor köszöntsön (budapesti idő)
    hour: 8,
  },

  // ===== Bump-emlékeztető (DISBOARD) =====
  bump: {
    enabled: true,
    // Ide megy az emlékeztető. Ha üres, oda, ahol utoljára bumpoltak.
    channelId: '',
    // Ezt a rangot pingeli az emlékeztető. Ha üres, nem pingel senkit.
    pingRoleId: '',
    // A DISBOARD 2 óránként enged bumpolni
    intervalMinutes: 120,
    // A DISBOARD bot azonosítója. Ha nem egyezik, a bot a "DISBOARD" nevű botot is felismeri.
    disboardId: '302050872383242240',
  },

  // ===== Biztonság: raidvédelem, spamvédelem, anti-nuke =====
  // A bot rangja legyen a LEGFELSŐ a rangok listájában, különben a fölötte lévőket nem tudja megállítani.
  security: {
    enabled: true,
    // Megbízható felhasználók és rangok azonosítói. Rájuk nem vonatkozik az anti-nuke és a spamvédelem.
    // A szerver tulajdonosa és a fenti ownerRoleIds rangok mindig megbízhatók.
    // A /security whitelist-add paranccsal Discordból is bővítheted.
    whitelist: [
      '678344927997853742', // Sapphire bot: ő adja a rangot az új tagoknak
    ],

    raid: {
      enabled: true,
      // Ha ennyi ember lép be ennyi másodpercen belül, a bot raid módba kapcsol
      joinThreshold: 8,
      joinWindowSeconds: 10,
      // Raid módban az újonnan belépők: 'timeout' (némítás a raid mód végéig) vagy 'none' (csak riasztás).
      // A bot senkit nem rúg ki.
      action: 'timeout',
      // Ennyi perc után a raid mód magától kikapcsol
      durationMinutes: 10,
      // Raid módba lépéskor az összes csatorna zárolása is (mint a /security lockdown)
      autoLockdown: false,
      // Raid módon kívül a nagyon friss fiókok kezelése: 'none' vagy 'timeout'
      youngAccountAction: 'none',
      minAccountAgeDays: 3,
    },

    spam: {
      enabled: true,
      // Ennyi üzenet ennyi másodpercen belül már spamnek számít
      messages: 6,
      windowSeconds: 5,
      // Ennyi vagy több említés (tag, rang, @everyone) egy üzenetben
      mentions: 5,
      timeoutMinutes: 10,
    },

    nuke: {
      enabled: true,
      // 'strict': aki a megbízható rangok ALATT van (és minden idegen bot), az egyetlen szerverbeállítást
      //           sem módosíthat. Minden ilyen lépést a bot azonnal visszacsinál, és megbünteti.
      // 'limits': csak a lenti határértékek fölött lép közbe.
      mode: 'strict',
      // Ezek a rangok (név vagy azonosító) és minden fölöttük lévő rang megbízható.
      // A nevekben a szóköz, emoji és kis-nagybetű nem számít.
      trustedRoles: ['Founder', 'Ügyfélszolgálat'],
      // Ennyi másodpercen belül ennyi művelet egy embertől már támadásnak számít
      windowSeconds: 10,
      limits: {
        channelDelete: 3,
        channelCreate: 5,
        roleDelete: 3,
        roleCreate: 5,
        ban: 3,
        kick: 5,
        webhookCreate: 3,
      },
      // A támadó büntetése: 'strip' (minden rang elvétele), 'kick' vagy 'ban'
      punishment: 'strip',
      // Nem megbízható ember által behívott botot azonnal kirúg
      blockBots: true,
      // Nem megbízható ember által adott veszélyes jogot (pl. Administrator) azonnal visszavon
      protectDangerousPermissions: true,
    },
  },

  // A közös üzenetek nyelve (panelek, ticketek, napló, kártyák): 'hu' vagy 'en'.
  // A tagoknak szóló válaszok mindig a saját Discord-nyelvüket követik.
  // A lenti szövegeket (kategóriák, kérdések, üdvözlés) ehhez igazítva írd át, ha 'en'-re váltasz.
  language: 'hu',

  // Régi beállítás (a warnLadder felülírja). Ennyi figyelmeztetés után a bot automatikusan némít.
  warnAutoMute: { count: 3, minutes: 60 },

  // ===== Figyelmeztetés-lépcső =====
  // muteAt: minden ennyiedik figyelmeztetésnél némítás (muteMinutes percre). kickAt: ennyinél kirúgás.
  // banAt: ennyinél kitiltás. 0 = az a lépcsőfok ki van kapcsolva.
  warnLadder: { enabled: true, muteAt: 3, muteMinutes: 60, kickAt: 5, banAt: 0 },

  // ===== Automod =====
  // Ehhez a Discord fejlesztői oldalán (Bot fül) kapcsold be a MESSAGE CONTENT INTENT-et.
  // A tulajokra, a megbízható listára és az üzenetkezelő joggal rendelkezőkre nem vonatkozik.
  automod: {
    links: {
      enabled: true,
      // Itt szabad idegen meghívót küldeni (a partner csatornák mindig engedélyezettek)
      allowedChannelIds: [],
      // A saját szerver meghívója mindenhol mehet
      allowOwnInvites: true,
      // Kapjon-e figyelmeztetést is (a figyelmeztetés-lépcső szerint)
      warn: false,
    },
    words: {
      enabled: true,
      // Kapjon-e figyelmeztetést is
      warn: true,
      // Ékezet és kis-nagybetű nem számít, a k4rv4 és kuuurva írásmódot is felismeri.
      // 3 betűig csak egész szóként, 4 betűnél szó elejeként, 5-től bárhol a szóban számít.
      list: [
        'kurva', 'geci', 'fasz', 'buzi', 'picsa', 'pina', 'basz', 'kibasz', 'elbasz', 'bazdmeg', 'kocsog', 'csicska', 'anyadat', 'anyadba', 'nyomorek',
        'nigger', 'nigga', 'faggot', 'retard', 'whore', 'cunt', 'kys',
      ],
    },
    scam: {
      // Átverős link szűrő: hamis Discord / Steam / „free nitro” oldalak. Az igazi oldalakra nem szól.
      enabled: true,
      // Mit csináljon a küldővel (általában feltört fiók): 'timeout' = némítás, 'kick', 'ban', 'delete' = csak törlés
      action: 'timeout',
      timeoutHours: 24,
      // Ide írhatsz plusz tiltott oldalakat (pl. 'valami-csalas.ru')
      extraDomains: [],
      // Ezekre az oldalakra soha ne szóljon (ha tévesen jelezne valamit)
      allowDomains: [],
    },
    spam: {
      // Tömeges említés: ennyi különböző tag/rang pingelése egy üzenetben (a @everyone 5-nek számít)
      mentions: { enabled: true, max: 5, warn: true },
      // Csupa nagybetű: legalább ennyi betűs üzenetnél, ha a betűk ennyi %-a nagybetű
      caps: { enabled: true, minLength: 12, percent: 75 },
      // Túl sok emoji egy üzenetben
      emoji: { enabled: true, max: 10 },
      // Ugyanaz az üzenet ennyiszer, ennyi másodpercen belül → törlés és rövid némítás
      duplicates: { enabled: true, count: 3, seconds: 30, timeoutMinutes: 5, warn: false },
    },
    newAccounts: {
      // Gyanús új fiók: ennél fiatalabb fiók belépésekor jelez
      enabled: true,
      days: 1,
      // 'alert' = csak jelez, 'timeout' = némítja is, amíg át nem nézed
      action: 'alert',
      timeoutHours: 24,
      // Ide küldi a jelzést gombokkal (Rendben / Kirúgás / Kitiltás). Üres = a napló csatornába.
      channelId: '',
    },
  },

  // ===== Shop =====
  shop: {
    // Ide kerülnek a rendelés kártyák a státusz gombokkal (csak a csapat lássa!)
    ordersChannelId: '',
    // Ide kerülnek a vevők csillagos értékelései (vouch)
    vouchChannelId: '',
    // Ők kezelhetik a rendeléseket (a tulajok és a support rang mindig)
    staffRoleIds: [],
    currency: 'Ft',
    panelTitle: '🛍️ Penthouse Shop – árlista és készlet',
    panelText: '🛒 Válaszd ki lent, mit szeretnél, és rendelj egyből! / Pick below and order right away!',
    // Közvetlen rendelés ticket nélkül: az árlista panel alatt egy menüből lehet rendelni
    directOrder: true,
    // Szállítási módok. A vevő rendeléskor választ, az ára hozzáadódik a végösszeghez.
    // needsAddress: false = nem kér címet (pl. személyes átvétel). Az árakat írd át a sajátjaitokra!
    deliveryMethods: [
      { emoji: '📦', label: 'Csomagautomata', price: 0, details: '', needsAddress: true, addressLabel: 'Melyik automata? (város, cím)', addressHint: 'pl. Foxpost, Budapest, Váci út 1.' },
      { emoji: '🚚', label: 'Házhozszállítás', price: 0, details: '', needsAddress: true },
      { emoji: '🤝', label: 'Személyes átvétel', price: 0, details: '', needsAddress: false },
    ],
    // Ennyi kifizetetlen rendelése lehet egyszerre egy tagnak (spam ellen)
    maxOpenOrders: 3,
    // Fizetési lehetőségek: ezt látja a vevő rendelés után. A "url" nem kötelező (pl. PayPal link → gomb lesz belőle).
    // Pl. { emoji: '🅿️', label: 'PayPal', details: 'Küldd barátnak: valami@gmail.com', url: 'https://paypal.me/valami' }
    paymentMethods: [],
    // Hűségpont: ennyi pont jár minden kész rendelés után
    pointsPerOrder: 10,
    // Mire lehet beváltani a pontokat (legfeljebb 5)
    rewards: [
      { cost: 50, label: '5% kedvezmény' },
      { cost: 100, label: '10% kedvezmény' },
      { cost: 250, label: '25% kedvezmény' },
    ],
  },

  // ===== Push értesítés a telefonra (ntfy app) =====
  // Telepítsd az ntfy appot, iratkozz fel egy egyedi témára (pl. penthouse-x7k2q9), és írd be ide.
  notify: {
    enabled: false,
    topic: '',
    tickets: true,
    partners: true,
    applications: true,
    bot: true,
    battery: true,
    automod: true,
    shop: true,
  },

  // ===== Akkumulátor figyelő =====
  // Ennyi százalék alatt szól (privátban és push értesítésben), ha a telefon nem tölt.
  battery: { warnAt: 15, alert: true },

  // A vezérlőpulton kikapcsolt modulok (a Modulok oldalon kapcsolható).
  disabledModules: [],

  // A bot neve alatt megjelenő szöveg: "Nézi: ..."
  status: 'a szervert',

  // A "...En" mezők az angol szövegek, ha a language 'en'.
  ticketPanel: {
    title: '🎫 Segítség kell?',
    titleEn: '🎫 Need help?',
    description: 'Válaszd ki, miben segíthetünk, és nyílik egy privát csatorna a csapattal.',
    descriptionEn: 'Pick what you need help with, and a private channel opens with the team.',
  },
  // Legfeljebb 5 kategória. Az "id" csak angol kisbetű és szám legyen.
  // Kategóriánként legfeljebb 5 kérdés. "long: true" = több soros válasz, "optional: true" = nem kötelező.
  // A kérdés szövege legfeljebb 45 karakter lehet.
  ticketCategories: [
    {
      id: 'hiba',
      label: 'Hibajelentés',
      labelEn: 'Bug report',
      emoji: '🐞',
      questions: [
        { label: 'Mi a hiba?', labelEn: 'What is the problem?', long: true },
        { label: 'Hol és mikor történt?', labelEn: 'Where and when did it happen?' },
        { label: 'Kép vagy videó linkje', labelEn: 'Link to a picture or video', optional: true },
      ],
    },
    {
      id: 'kerdes',
      label: 'Kérdés',
      labelEn: 'Question',
      emoji: '❓',
      questions: [{ label: 'Mi a kérdésed?', labelEn: 'What is your question?', long: true }],
    },
    {
      id: 'jelentes',
      label: 'Tag jelentése',
      labelEn: 'Report a member',
      emoji: '🚨',
      questions: [
        { label: 'Kit jelentesz? (név)', labelEn: 'Who are you reporting? (name)' },
        { label: 'Mi történt?', labelEn: 'What happened?', long: true },
        { label: 'Bizonyíték linkje (kép, videó)', labelEn: 'Link to proof (picture, video)', optional: true },
      ],
    },
    {
      id: 'egyeb',
      label: 'Egyéb',
      labelEn: 'Other',
      emoji: '💬',
      questions: [{ label: 'Miben segíthetünk?', labelEn: 'How can we help?', long: true }],
    },
  ],

  ticketInactivity: {
    // Ennyi óra csend után a bot megkérdezi, kell-e még a ticket
    remindHours: 24,
    // Ha az emlékeztető után ennyi óráig senki nem ír, a bot lezárja
    closeHours: 24,
  },

  changelogTypes: [
    { id: 'frissites', label: 'Frissítés', labelEn: 'Update', emoji: '📢', color: 0x5865f2 },
    { id: 'ujdonsag', label: 'Újdonság', labelEn: 'New feature', emoji: '✨', color: 0x57f287 },
    { id: 'javitas', label: 'Javítás', labelEn: 'Fix', emoji: '🛠️', color: 0xfee75c },
    { id: 'esemeny', label: 'Esemény', labelEn: 'Event', emoji: '🎉', color: 0xeb459e },
  ],
  // A changelog sorok elején ezek a jelek ikonra cserélődnek
  changelogLineIcons: { '+': '🟢', '-': '🔴', '!': '🟡' },

  // Ha a rang neve tartalmazza a szót, ez az ikon kerül a gombjára
  roleEmojis: { minecraft: '⛏️', cs2: '🔫', valorant: '🎯', gta: '🚗', roblox: '🧱' },

  // /lfg játékok. Legfeljebb 25 sor. A "roleName" a játékrang neve: ha van ilyen rang,
  // csak a tagjai csatlakozhatnak. Ha nincs, bárki jöhet.
  lfgGames: [
    { id: 'minecraft', label: 'Minecraft', emoji: '⛏️', roleName: 'Minecraft', color: 0x62b246 },
    { id: 'cs2', label: 'CS2', emoji: '🔫', roleName: 'CS2', color: 0xf0a030 },
    { id: 'valorant', label: 'Valorant', emoji: '🎯', roleName: 'Valorant', color: 0xfd4556 },
    { id: 'gta', label: 'GTA V', emoji: '🚗', roleName: 'GTA V', color: 0x2fa84f },
    { id: 'roblox', label: 'Roblox', emoji: '🧱', roleName: 'Roblox', color: 0x3b82f6 },
  ],
  lfgExpiryHours: 3,
  // Ennyien állhatnak sorba tartaléknak egy kártyán
  lfgMaxReserves: 5,

  // A kategóriát és a létrehozó hangcsatornát TE hozod létre, a bot csak megkeresi őket
  // (azonosító alapján, vagy ha az nincs megadva, név alapján). Csak a tagok saját szobáit hozza létre.
  // FONTOS: ebben a kategóriában minden üres hangcsatornát töröl, kivéve a létrehozó csatornát.
  tempVoice: {
    categoryId: '1567406049802195104',
    hubId: '1567406051215548488',
    categoryName: 'I D E I G L E N E S V C',
    // A régi nevén is megtalálja, ha még nem nevezted át.
    categoryOldNames: ['🔊 • Ideiglenes szobák'],
    hubName: '➕ • Szoba létrehozása',
    // Ennyi perc múlva törlődik a csapatszoba, ha senki nem lépett be
    emptyTimeoutMinutes: 5,
  },

  // A bot SOHA nem hoz létre csatornát. Ha megadod az azonosítót (channelId), azt használja.
  // Ha nincs megadva, név alapján keres, és az első találat után megjegyzi az azonosítót,
  // így utána nyugodtan átnevezheted vagy áthelyezheted.
  clips: {
    channelId: '1566601542155501608',
    channelName: '🎬•klipek',
    cooldownMinutes: 10,
    // Innen fogad el linket a bot
    allowedDomains: ['youtube.com', 'youtu.be', 'twitch.tv', 'medal.tv', 'streamable.com', 'tiktok.com'],
  },
  suggestions: {
    channelId: '',
    channelName: '💡•otletek',
    cooldownMinutes: 10,
  },

  // Üdvözlés. Ha megadod a szabályok csatornáját, a kártya hivatkozik rá. Pl. rulesChannelId: '123...'
  rulesChannelId: '',
  // Búcsúüzenet az üdvözlő csatornában, amikor valaki kilép. Kikapcsolás: false
  goodbyeMessage: true,
  // Ide küldi a bot az üdvözlő (és búcsú) üzeneteket. Ha üres, a .env WELCOME_CHANNEL_ID-ja számít.
  welcomeChannelId: '',
  // {user} = az új tag, {server} = a szerver neve
  welcomeTitle: '✧ ˚ Üdv a {server}-ban! ˚ ✧',
  welcomeMessage: '**Szia {user}!** Örülünk, hogy itt vagy! 🎉',
  welcomeMessageEn: '**Hey {user}!** Welcome to {server}! 🎉',
  // A rangválasztó csatorna (🪄︱roles). Ha megadod, az üdvözlés hivatkozik rá.
  rolesChannelId: '',
  // Generált üdvözlő kép a tag nevével (lila-türkiz neon). Kikapcsolás: false
  welcomeImage: true,
  welcomeColor: 0xa855f7,

  // ===== Vezérlőpult =====
  // true = a vezérlőpult más eszközről is megnyitható ugyanazon a Wi-Fi-n (pl. http://192.168.1.20:3000).
  // false = csak azon a telefonon, amin a bot fut. Változtatás után újraindítás kell.
  dashboardLan: true,
  // true = bárhonnan elérhető az interneten is, egy ingyenes Cloudflare alagúton (Termuxban: pkg install cloudflared).
  // Csak legalább 10 karakteres DASHBOARD_PASSWORD esetén indul. A cím minden indításkor új (a bot elküldi privátban).
  dashboardRemote: true,
  // Automatikus frissítés a GitHubról (ugyanaz, mint az "npm run update", csak magától).
  // mode: 'auto' = letölti és újraindul, 'notify' = csak szól, hogy van új verzió. hours = milyen gyakran nézze.
  autoUpdate: { enabled: true, mode: 'auto', hours: 6 },

  // Nyilvános állapotoldal belépés nélkül: <cím>/allapot (és /status.json). Csak a bot állapota és a taglétszám látszik.
  publicStatus: true,
  // Tailscale: a bot telefonjának neve a Tailscale-ben (pl. 'penthouse'). Így az állandó link: http://penthouse:3000
  // (a te eszközeidről, bárhonnan, ha mindegyiken be van kapcsolva a Tailscale app ugyanazzal a fiókkal).
  tailscaleName: '',

  // ===== Játékos részek =====
  // Csapatkereső (/lfg), Most játszik panel és játékrangok. false = kikapcsolva (a kód megmarad).
  // Visszakapcsolás: true, vagy a vezérlőpulton az Általános oldalon, utána újraindítás.
  gameFeatures: false,

  // ===== Most játszik panel =====
  // FONTOS: bekapcsolás előtt a Discord fejlesztői oldalán (Bot fül) kapcsold be a PRESENCE INTENT-et,
  // különben a bot nem indul el. A vezérlőpulton is be- és kikapcsolható.
  nowPlaying: {
    enabled: false,
    channelId: '',
    // A játék neve a Discord-tevékenységben (kisbetű, részlet is elég)
    games: [
      { id: 'cs2', label: 'CS2', emoji: '🔫', match: ['counter-strike 2', 'cs2'] },
      { id: 'valorant', label: 'Valorant', emoji: '🎯', match: ['valorant'] },
      { id: 'minecraft', label: 'Minecraft', emoji: '⛏️', match: ['minecraft', 'lunar client'] },
      { id: 'gta', label: 'GTA V', emoji: '🚗', match: ['grand theft auto', 'fivem', 'gta'] },
      { id: 'roblox', label: 'Roblox', emoji: '🧱', match: ['roblox'] },
    ],
  },

  // ===== Számláló csatornák =====
  // Csatornák, amelyek neve magától frissül. Helyettesítők: {members} {humans} {bots} {online} {boosts} {playing}
  // Az {online} és {playing} csak bekapcsolt Most játszik panellel (PRESENCE INTENT) működik.
  // Pl. { channelId: '123...', template: '👥 Tagok: {members}' }
  counters: [],
};

// A webes vezérlőpult módosításai felülírják a fenti értékeket (data/settings-override.json).
module.exports = require('./src/overrides').apply(module.exports);
