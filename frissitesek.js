// A bot frissítései, a legújabb legyen legfelül.
// Induláskor a bot a még ki nem tett verziókat beírja a Changelog csatornába.
// A "valtozasok" a nyilvános Changelog csatornába, a "privatValtozasok" a logs csatornába kerül.
// Bármelyik elhagyható. A sorok elején a + zöld, a - piros, a ! sárga ikon lesz.
// Az "en" rész nem kötelező: ha a settings.js-ben language: 'en', ezt használja helyette.
module.exports = [
  {
    verzio: '2.43.0',
    cim: 'Elérhető csapat panel és aktivitás hőtérkép',
    valtozasok: [
      '+ Új panel: látszik, ki segít most a csapatból (szolgálatban), és ki mikor írt utoljára',
      '+ Ha senki sincs szolgálatban, a panel szól, hogy nyiss ticketet, és amint valaki ráér, válaszol',
    ],
    privatValtozasok: [
      '+ A csapattagok a panel gombjával vagy a /szolgalat paranccsal lépnek szolgálatba és ki. 8 óra után magától kilépteti őket',
      '+ /csapat-panel: kirakja a panelt. A vezérlőpulton (Emeletek és csapat) is kirakható, és ott ki is léptethetsz valakit',
      '+ Áttekintő: hőtérkép, hogy a hét melyik napján, hány órakor a legaktívabb a szerver, és mikor a legjobb bejelentést kirakni',
      '! A hőtérkép mostantól gyűjt adatot, pár nap után lesz igazán hasznos',
    ],
    en: {
      cim: 'Team available panel and activity heatmap',
      valtozasok: [
        '+ New panel: shows who from the team is helping now (on duty), and when others last wrote',
        '+ If nobody is on duty, the panel tells you to open a ticket, and someone will answer as soon as they can',
      ],
      privatValtozasok: [
        '+ Team members go on and off duty with the panel button or /duty. After 8 hours they are set off duty automatically',
        '+ /staff-panel posts the panel. You can also post it on the dashboard (Floors and team) and set someone off duty there',
        '+ Overview: a heatmap of which day and hour the server is most active, and the best time for announcements',
        '! The heatmap starts collecting now, it gets really useful after a few days',
      ],
    },
  },
  {
    verzio: '2.42.0',
    cim: 'Automatikus frissítés',
    privatValtozasok: [
      '+ A bot 6 óránként megnézi a GitHubot, és ha van új verzió, magától letölti és újraindul. Nem kell többé npm run update',
      '+ Vezérlőpult → Általános: látszik a verzió, mikor nézte utoljára, mi az újdonság, és van „Ellenőrzés most” és „Frissítés most” gomb',
      '+ Beállítható, hogy csak szóljon (push értesítés és napló), vagy magától frissítsen, és hogy milyen gyakran nézze',
      '! Ha a bot mappájában kézzel átírtál egy fájlt, nem írja felül, hanem szól',
    ],
    en: {
      cim: 'Automatic updates',
      privatValtozasok: [
        '+ Every 6 hours the bot checks GitHub, and if there is a new version it downloads it and restarts by itself. No more npm run update',
        '+ Dashboard → General: shows the version, the last check, what is new, with Check now and Update now buttons',
        '+ Choose whether it only tells you (push and log) or updates by itself, and how often it checks',
        '! If you edited a file in the bot folder by hand, it does not overwrite it, it tells you instead',
      ],
    },
  },
  {
    verzio: '2.41.0',
    cim: 'Átverős link szűrő és spam szűrők',
    valtozasok: [
      '+ A bot törli az átverős linkeket (hamis Discord, Steam, „free nitro” oldalak), és figyelmeztet, hogy ne kattints rájuk',
      '+ Spam szűrők: túl sok említés, csupa nagybetű, túl sok emoji, ugyanaz az üzenet többször egymás után',
      '! Ha a fiókodból átverős link ment ki, valaki belépett a fiókodba: azonnal változtass jelszót',
    ],
    privatValtozasok: [
      '+ Az átverős linket küldőt a bot alapból 24 órára némítja (gyakran feltört fiók), és privátban szól neki. Kirúgásra vagy kitiltásra is állítható',
      '+ Minden szűrő külön kapcsolható és állítható az Automod oldalon, mentés után azonnal él',
      '+ Plusz tiltott oldalak és „soha ne szóljon” oldalak listája, ha valamit tévesen jelezne',
      '+ Az Automod oldalon és a tagok idővonalán is látszanak az új esetek',
    ],
    en: {
      cim: 'Scam link filter and spam filters',
      valtozasok: [
        '+ The bot deletes scam links (fake Discord, Steam, free nitro sites) and warns not to click them',
        '+ Spam filters: too many mentions, all caps, too many emojis, the same message repeated',
        '! If a scam link was sent from your account, someone got into it: change your password right away',
      ],
      privatValtozasok: [
        '+ The scam sender is timed out for 24 hours by default (often a hacked account) and gets a DM. Can be set to kick or ban',
        '+ Every filter can be switched and tuned on the Automod page, live right after saving',
        '+ Extra blocked sites and a never-flag list, in case something is flagged by mistake',
        '+ New cases show on the Automod page and on member timelines',
      ],
    },
  },
  {
    verzio: '2.40.0',
    cim: 'Kétnyelvű ticket',
    valtozasok: [
      '+ A ticket panel, a gombok és a ticket csatorna üzenetei magyarul és angolul is megjelennek',
      '+ Az átvétel, a lezárás, az emlékeztető és a privát értesítés is kétnyelvű',
    ],
    privatValtozasok: [
      '! Rakd ki újra a ticket panelt a /ticket-panel paranccsal, és a régit töröld ki',
    ],
    en: {
      cim: 'Bilingual tickets',
      valtozasok: [
        '+ The ticket panel, buttons and ticket channel messages show in Hungarian and English',
        '+ Claiming, closing, reminders and the DM are bilingual too',
      ],
      privatValtozasok: [
        '! Post the ticket panel again with /ticket-panel and delete the old one',
      ],
    },
  },
  {
    verzio: '2.39.2',
    cim: 'A bot jobban megtalálja a beállítás fájlt',
    privatValtozasok: [
      '+ A bot a beállítás fájlt (.env vagy env.txt) a szomszéd mappákban is megkeresi, pl. ha a zip kicsomagolásakor almappába került',
      '+ Ha nem találja, a konzolba kiírja, melyik mappában kereste, és milyen fájlok vannak ott',
      '- Javítva: a szóközös, idézőjeles vagy iPhone/Windows szerkesztővel mentett fájlt is jól olvassa',
    ],
    en: {
      cim: 'The bot finds the settings file more reliably',
      privatValtozasok: [
        '+ The bot also looks for the settings file (.env or env.txt) in neighbouring folders, e.g. when the zip unpacked into a subfolder',
        '+ If it is not found, the console shows which folder was searched and which files are there',
        '- Fixed: files with spaces, quotes or saved by iPhone/Windows editors are read correctly',
      ],
    },
  },
  {
    verzio: '2.39.1',
    cim: 'A beállítás fájl env.txt néven is jó',
    privatValtozasok: [
      '+ A titkos beállításokat (token, szerver ID) a bot az env.txt vagy env nevű fájlból is beolvassa, mert iPhone-ról nem lehet .env nevű fájlt menteni',
    ],
    en: {
      cim: 'The settings file also works as env.txt',
      privatValtozasok: [
        '+ The bot also reads the secret settings (token, server ID) from a file named env.txt or env, because iPhones cannot save a file named .env',
      ],
    },
  },
  {
    verzio: '2.39.0',
    cim: 'Időre szóló moderátor és admin jelentkezés',
    valtozasok: [
      '+ A jelentkezés panelen látszik, hogy a moderátor és az admin jelentkezés nyitva van-e, és meddig lehet jelentkezni',
      '! Határidő után a gomb lezárul 🔒, és ha még nem nyílt meg, a bot megmondja, mikor nyílik',
    ],
    privatValtozasok: [
      '+ A moderátor és az admin jelentkezésnek külön megadható a kezdete és a határideje (vezérlőpult → Jelentkezések, vagy /jelentkezes-ido)',
      '+ A panel magától frissül, amikor egy jelentkezés kinyílik vagy lezárul, a régi kint lévő panel is',
      '+ Vezérlőpult: „Jelentkezések most” kártya az állapottal, és panel kirakása egy kattintással',
      '- Javítva: a vezérlőpulton néhány soros mező (fizetés, szállítás, embed mezők) rosszul tördelődött',
    ],
    en: {
      cim: 'Time-limited moderator and admin applications',
      valtozasok: [
        '+ The application panel shows whether moderator and admin applications are open, and until when',
        '! After the deadline the button locks 🔒, and if it has not opened yet, the bot tells you when it opens',
      ],
      privatValtozasok: [
        '+ Moderator and admin applications can each have a start and a deadline (dashboard → Applications, or /application-time)',
        '+ The panel updates itself when applications open or close, the old posted panel too',
        '+ Dashboard: "Applications right now" card with the status, and posting the panel in one click',
        '- Fixed: some row fields on the dashboard (payment, delivery, embed fields) wrapped badly',
      ],
    },
  },
  {
    verzio: '2.38.0',
    cim: 'Shop igazi termékekhez: méret, szállítás, cím',
    valtozasok: [
      '+ Rendeléskor kiválaszthatod a méretet vagy változatot (pl. S, M, L, XL) és a szállítási módot',
      '+ Megadod a neved, az elérhetőséged és a szállítási címet (személyes átvételnél cím nem kell)',
      '+ A végösszegben a szállítás ára is benne van, és rendelés előtt látod a termék képét',
      '! A kuponkódot (PH-…) a megjegyzés mezőbe írd',
    ],
    privatValtozasok: [
      '+ Termékeknél: méretek / változatok és kép linkje',
      '+ Szállítási módok a Shop → Beállítás fülön (név, ár, címet kér-e)',
      '+ A rendelés kártyán és a vezérlőpulton ott a méret, a szállítás és a vevő szállítási adatai',
      '! A rendelések csatorna legyen zárt, mert ott vannak a vevők címei és telefonszámai',
      '! Írd át a szállítási módok árait, alapból 0 Ft (ingyenes)',
    ],
    en: {
      cim: 'Shop for real products: size, delivery, address',
      valtozasok: [
        '+ When ordering, pick the size or option (e.g. S, M, L, XL) and the delivery method',
        '+ Enter your name, contact and shipping address (no address needed for pickup)',
        '+ The total includes delivery, and you see the product picture before ordering',
        '! Write the coupon code (PH-…) in the note field',
      ],
      privatValtozasok: [
        '+ Products: sizes / options and an image link',
        '+ Delivery methods on Shop → Settings (name, price, asks for address)',
        '+ Order cards and the dashboard show the size, delivery and the buyer shipping details',
        '! Keep the orders channel private, it holds buyer addresses and phone numbers',
        '! Set the delivery prices, they are 0 Ft (free) by default',
      ],
    },
  },
  {
    verzio: '2.37.0',
    cim: 'Közvetlen rendelés a shopban, ticket nélkül',
    valtozasok: [
      '+ Mostantól ticket nélkül is rendelhetsz: az árlista alatti menüben válaszd ki a terméket, add meg a darabszámot és a neved, és kész',
      '+ Rendelés után egyből látod, hogyan tudsz fizetni, és privátban is megkapod',
      '+ Fizetés után nyomd meg a Kifizettem gombot, és a csapat azonnal értesül',
      '+ A /pontok-nál kapott kuponkódot rendeléskor be tudod írni',
      '! Amíg nem fizettél, a Mégse gombbal lemondhatod a rendelést',
    ],
    privatValtozasok: [
      '+ Közvetlen rendelés: a rendelés kártya magától megjelenik a rendelések csatornában, „💸 Fizetett – ellenőrizd!” jelzéssel, amikor a vevő fizetett',
      '+ Új beállítások a Shop → Beállítás fülön: fizetési lehetőségek (név, leírás, link gomb), mit kérdezzen a bot, kifizetetlen rendelések korlátja',
      '! Írd be a fizetési lehetőségeiteket, és rakd ki újra az árlista panelt (vagy indítsd újra a botot, a régi panel magától megkapja a menüt)',
    ],
    en: {
      cim: 'Direct ordering in the shop, no ticket needed',
      valtozasok: [
        '+ You can now order without a ticket: pick the product in the menu under the price list, add the amount and your name, done',
        '+ Right after ordering you see how to pay, and you get it in DM too',
        '+ After paying press I paid, and the team is notified right away',
        '+ You can enter the coupon code from /points when ordering',
        '! Until you pay, you can cancel the order with the Cancel button',
      ],
      privatValtozasok: [
        '+ Direct orders: the order card appears in the orders channel by itself, marked "💸 Paid – check it!" when the buyer paid',
        '+ New settings on Shop → Settings: payment methods (name, details, link button), what the bot asks, unpaid order limit',
        '! Add your payment methods and post the price list panel again (or restart the bot, the old panel gets the menu by itself)',
      ],
    },
  },
  {
    verzio: '2.36.1',
    cim: 'Szivárvány téma a vezérlőpulton',
    privatValtozasok: [
      '+ Új 🌈 Szivárvány téma a vezérlőpulton (menü alja): folyamatosan körbefutó színek a gombokon, kereteken, számokon és a háttérben',
      '- Javítva: a profilkép körüli forgó neon keret újra rendesen működik',
    ],
    en: {
      cim: 'Rainbow theme on the dashboard',
      privatValtozasok: [
        '+ New 🌈 Rainbow theme on the dashboard (bottom of the menu): colours flowing around buttons, borders, numbers and the background',
        '- Fixed: the spinning neon ring around the avatar works again',
      ],
    },
  },
  {
    verzio: '2.36.0',
    cim: 'Rangmenük, szebb bejelentések, naptár, témák',
    valtozasok: [
      '+ Új gombos rangválasztó panelek: egy gombnyomással felveheted vagy leveheted a rangot',
      '+ Szebb bejelentések képpel, mezőkkel és link gombokkal',
    ],
    privatValtozasok: [
      '+ Rangmenü-készítő a vezérlőpulton: csatorna, cím, szöveg, szín, gombok emojival, „csak egy választható” mód, élő előnézet. Módosításkor a kint lévő üzenet frissül',
      '+ Embed-szerkesztő a Bejelentés oldalon: saját szín, nagy és kis kép, szerző, lábléc, időbélyeg, mezők, link gombok, gyors sablonok',
      '+ Naptár az Időzített üzenetek oldalon, és egyszeri (dátumos) bejelentések is, ugyanazzal a szép embeddel',
      '+ Napló-kereső: egy tag adatlapján minden látszik (emelet, ticketek, rendelések, pontok, automod, jelentkezés, szülinap) és egy idővonal',
      '+ Témaváltó a menü alján: lila neon, piros-fekete Penthouse, fehér',
      '+ Nyilvános állapotoldal: <cím>/allapot – jelszó nélkül látszik, hogy fut-e a bot és hány tag van (kikapcsolható)',
    ],
    en: {
      cim: 'Role menus, nicer announcements, calendar, themes',
      valtozasok: [
        '+ New button role pickers: take or remove a role with one tap',
        '+ Nicer announcements with images, fields and link buttons',
      ],
      privatValtozasok: [
        '+ Role menu builder on the dashboard: channel, title, text, colour, buttons with emoji, "only one" mode, live preview. Editing updates the posted message',
        '+ Embed editor on the Announcement page: custom colour, large and small image, author, footer, timestamp, fields, link buttons, quick templates',
        '+ Calendar on the Scheduled messages page, plus one-time (dated) announcements with the same rich embed',
        '+ Log search: a member profile shows everything (floor, tickets, orders, points, automod, application, birthday) and a timeline',
        '+ Theme switcher at the bottom of the menu: purple neon, red-black Penthouse, white',
        '+ Public status page: <address>/status – shows without a password whether the bot runs and the member count (can be turned off)',
      ],
    },
  },
  {
    verzio: '2.35.0',
    cim: 'Shop: rendeléskövető, vouch, készlet, kívánságlista, hűségpont',
    valtozasok: [
      '+ Rendeléskövető: a rendelésed állapotát privátban kapod (fizetésre vár → folyamatban → kész), és a /rendeles enyeim paranccsal bármikor megnézheted',
      '+ Vouch: kész rendelés után csillagokkal értékelheted a vásárlást, és az értékelés kikerül a vouch csatornába',
      '+ Készletjelző: a Limited-Drop termékeknél látod, hány darab maradt, és ha elfogy, ELFOGYOTT lesz',
      '+ Kívánságlista: a /kivansag paranccsal felírhatod, mit szeretnél a shopban, és szavazhatsz a többiekre',
      '+ Hűségpont: minden vásárlás után pont jár, amit a /pontok paranccsal kedvezményre válthatsz',
    ],
    privatValtozasok: [
      '+ Új Shop oldal a vezérlőpulton: rendelések létrehozása és léptetése, termékek és készlet, értékelések, pontok, kívánságlista, panelek kirakása',
      '+ /rendeles uj: a csapat rendelést rögzít egy tagnak, a rendelés kártya a státusz gombokkal a rendelések csatornába kerül',
      '+ /shop: az árlista és készlet panel vagy a kívánságlista panel kirakása, ami magától frissül',
      '! Állítsd be a vezérlőpulton: Shop → Beállítás → Rendelések csatorna és Vouch csatorna',
    ],
    en: {
      cim: 'Shop: order tracking, vouches, stock, wishlist, loyalty points',
      valtozasok: [
        '+ Order tracking: you get your order status in DM (awaiting payment → in progress → done), and can check it any time with /order mine',
        '+ Vouches: after a finished order you can rate it with stars, and the review is posted to the vouch channel',
        '+ Stock display: Limited-Drop items show how many are left, and turn SOLD OUT when gone',
        '+ Wishlist: add what you want in the shop with /wish and vote for others',
        '+ Loyalty points: every purchase gives points you can redeem for discounts with /points',
      ],
      privatValtozasok: [
        '+ New Shop page on the dashboard: create and move orders, products and stock, reviews, points, wishlist, post panels',
        '+ /order new: the team records an order for a member, the order card with status buttons goes to the orders channel',
        '+ /shop: post the price list and stock panel or the wishlist panel, which update by themselves',
        '! Set on the dashboard: Shop → Settings → Orders channel and Vouch channel',
      ],
    },
  },
  {
    verzio: '2.34.0',
    cim: 'Automod, push értesítések és modul kapcsolók',
    valtozasok: [
      '+ Linkszűrő: más szerverek meghívóját csak a partner csatornában lehet küldeni',
      '+ Csúnya szó szűrő magyar és angol szavakkal',
      '! Aki sokszor kap figyelmeztetést, azt a bot magától némítja, majd kirúgja',
    ],
    privatValtozasok: [
      '+ Új Automod oldal a vezérlőpulton: linkszűrő, szószűrő, figyelmeztetés-lépcső, gyanús új fiókok – mind kapcsolható, és mentés után azonnal él',
      '+ Gyanús új fiók: a nagyon friss fiókokat a bot jelzi Rendben / Kirúgás / Kitiltás gombokkal, kérésre némítja is őket',
      '+ Push értesítés a telefonra az ingyenes ntfy appal: új ticket, partnerkérelem, jelentkezés, gyanús fiók, ha a bot leáll, ha lemerül a telefon',
      '+ Modulok oldal: minden funkció egy kapcsolóval ki- és bekapcsolható, újraindítás nélkül',
      '+ Változásnapló: látod, melyik eszközről ki mit állított át és mikor, és egy gombbal visszacsinálhatod',
      '+ Akkumulátor- és netfigyelő: a vezérlőpult mutatja a bot telefonjának töltöttségét és a kapcsolatot, és szól, ha 15% alá esik',
      '! A szűrőkhöz kapcsold be a MESSAGE CONTENT INTENT-et a Discord fejlesztői oldalán (Bot fül)',
      '! Az akkumulátorhoz Termuxban: pkg install termux-api, és a Termux:API app',
    ],
    en: {
      cim: 'Automod, push notifications and module switches',
      valtozasok: [
        '+ Link filter: invites to other servers are only allowed in the partner channel',
        '+ Bad word filter with Hungarian and English words',
        '! Members who get many warnings are timed out, then kicked by the bot automatically',
      ],
      privatValtozasok: [
        '+ New Automod page on the dashboard: link filter, word filter, warning ladder, suspicious new accounts – all switchable and live right after saving',
        '+ Suspicious new accounts: very new accounts are flagged with Fine / Kick / Ban buttons, and can be timed out too',
        '+ Push notifications to your phone with the free ntfy app: new ticket, partner request, application, suspicious account, bot stopped, low battery',
        '+ Modules page: turn any feature on or off with one switch, no restart',
        '+ Change log: see which device changed what and when, and undo it with one button',
        '+ Battery and network monitor: the dashboard shows the bot phone battery and connection, and warns below 15%',
        '! Turn on MESSAGE CONTENT INTENT in the Discord developer portal (Bot tab) for the filters',
        '! For the battery, run in Termux: pkg install termux-api, and install the Termux:API app',
      ],
    },
  },
  {
    verzio: '2.33.0',
    cim: 'Állandó link a vezérlőpulthoz Tailscale-lel',
    privatValtozasok: [
      '+ Tailscale támogatás: állandó, soha nem változó link a vezérlőpulthoz (pl. http://penthouse:3001), bárhonnan, a saját eszközeidről',
      '+ Új mező az Általános oldalon: „Tailscale név” – ide írd a bot telefonjának nevét a Tailscale-ben',
      '+ A link ott van a vezérlőpulton (másolás gombbal, QR kóddal), a /vezerlopult parancsnál és a bot indulásakor a Termuxban',
    ],
    en: {
      cim: 'Fixed dashboard link with Tailscale',
      privatValtozasok: [
        '+ Tailscale support: a fixed link to the dashboard that never changes (e.g. http://penthouse:3001), from anywhere, on your own devices',
        '+ New field on the General page: "Tailscale name" – the bot phone name in Tailscale',
        '+ The link is shown on the dashboard (with copy button and QR code), in /dashboard and in Termux when the bot starts',
      ],
    },
  },
  {
    verzio: '2.32.0',
    cim: 'Vezérlőpult bárhonnan, interneten is',
    privatValtozasok: [
      '+ A vezérlőpult most már bármilyen netről megnyitható (mobilnet, másik Wi-Fi), egy ingyenes Cloudflare alagúton át',
      '+ Az internetes cím ott van a vezérlőpulton (másolás gombbal és QR kóddal), a /vezerlopult parancsnál, és a bot privátban elküldi a szerver tulajdonosának',
      '+ Védelem: csak legalább 10 karakteres jelszóval indul, a belépés titkosított (https), és túl sok rossz jelszó után egy időre leáll a belépés',
      '+ Az Általános oldalon kikapcsolható: „Vezérlőpult bárhonnan”',
      '! Egyszer telepíteni kell Termuxban: pkg install cloudflared',
    ],
    en: {
      cim: 'Dashboard from anywhere, over the internet',
      privatValtozasok: [
        '+ The dashboard can now be opened from any network (mobile data, another Wi-Fi) through a free Cloudflare tunnel',
        '+ The internet address is on the dashboard (with copy button and QR code), in /dashboard, and the bot DMs it to the server owner',
        '+ Protection: it only starts with a password of at least 10 characters, the login is encrypted (https), and login pauses after too many wrong passwords',
        '+ It can be turned off on the General page: "Dashboard from anywhere"',
        '! Install once in Termux: pkg install cloudflared',
      ],
    },
  },
  {
    verzio: '2.31.2',
    cim: 'Két meghívó link a partner szövegben',
    privatValtozasok: [
      '+ A mi partner szövegünk végén most mindkét meghívó link szerepel',
    ],
    en: {
      cim: 'Two invite links in the partner text',
      privatValtozasok: [
        '+ Both invite links are now at the end of our partner text',
      ],
    },
  },
  {
    verzio: '2.31.1',
    cim: 'Könnyebb másolás a partner szövegnél',
    valtozasok: [
      '+ A bot leírja magyarul és angolul, hogyan kell kimásolni a partner szövegünket úgy, hogy a **, *, # jelek is megmaradjanak',
      '+ A partner szövegünket fájlban (Penthouse_partner.txt) is elküldi, így biztosan pontosan másolható',
    ],
    en: {
      cim: 'Easier copying of the partner text',
      valtozasok: [
        '+ The bot explains in Hungarian and English how to copy our partner text so the **, *, # marks stay',
        '+ Our partner text is also sent as a file (Penthouse_partner.txt), so it can be copied exactly',
      ],
    },
  },
  {
    verzio: '2.31.0',
    cim: 'A partner megkapja a mi partner szövegünket',
    valtozasok: [
      '+ Miután a partner elküldte a szövegét, a bot visszaküldi neki privátban a Penthouse partner szövegét, hogy ő is kirakja a szerverére',
    ],
    privatValtozasok: [
      '+ A mi partner szövegünk a vezérlőpulton átírható (Partnerek → Beállítások), alapból a partner-szoveg.md fájlból jön',
    ],
    en: {
      cim: 'Partners get our partner text',
      valtozasok: [
        '+ After a partner sends their text, the bot DMs them the Penthouse partner text so they can post it on their server too',
      ],
      privatValtozasok: [
        '+ Our partner text can be edited on the dashboard (Partners → Settings), by default it comes from partner-szoveg.md',
      ],
    },
  },
  {
    verzio: '2.30.0',
    cim: 'Partner szöveg privátban, kirakás a partner fórumba',
    valtozasok: [
      '+ Ha elfogadjuk a partnerségedet, a bot privátban (magyarul és angolul) elkéri a partner szövegedet',
      '+ Amint elküldöd, a bot kirakja a partner fórumba új bejegyzésként, a szervered képével és a meghívóddal együtt',
    ],
    privatValtozasok: [
      '+ Új beállítás: Partner fórum (pl. 💰︱partners). A vezérlőpulton a Partnerek → Beállítások fülön állítható',
      '+ Ha a partnernek zárva vannak a privát üzenetei, a napló szól, hogy kérjétek meg, írjon a botnak',
      '+ Partner eltávolításakor a fórum bejegyzése is törlődik',
      '! A privát üzenetekhez a bot új engedélyt használ, ezért frissítés után indítsd újra',
    ],
    en: {
      cim: 'Partner text by DM, posted to the partner forum',
      valtozasok: [
        '+ When your partnership is accepted, the bot asks for your partner text in a DM (in Hungarian and English)',
        '+ As soon as you send it, the bot posts it in the partner forum as a new post, with your server picture and invite',
      ],
      privatValtozasok: [
        '+ New setting: Partner forum (e.g. 💰︱partners). Set it on the dashboard under Partners → Settings',
        '+ If the partner has DMs closed, the log tells you to ask them to message the bot',
        '+ Removing a partner also deletes its forum post',
        '! The bot uses a new permission for DMs, so restart it after updating',
      ],
    },
  },
  {
    verzio: '2.29.0',
    cim: 'Partnerek a vezérlőpulton + még durvább animációk',
    privatValtozasok: [
      '+ Új menüpont: 🤝 Partnerek. Kérelmek elfogadása és elutasítása (indokkal) közvetlenül a vezérlőpultról, partnerek listája kereséssel, eltávolítás, és a partner panel kirakása bármelyik csatornába',
      '+ Statisztika a partnerekről: hány partner van, hány kérelem vár, és összesen hány tag van a partnereknél',
      '+ A Partnerek gomb a telefonos dokkba is bekerült',
      '+ Animációk: a kártyák 3D-ben fordulnak be, elfogadáskor kirepül a kártya, elutasításkor megrázkódik, a partnerek ikonja körül forgó neon gyűrű',
      '+ Oldalváltáskor elmosódó áttűnés, érintésre hullám effekt a gombokon',
      '* Ha Discordon fogadnak el vagy utasítanak el egy kérelmet, a kártya ugyanúgy frissül, mint eddig',
    ],
    en: {
      cim: 'Partners on the dashboard + even wilder animations',
      privatValtozasok: [
        '+ New page: 🤝 Partners. Accept or reject requests (with a reason) right from the dashboard, a searchable partner list, removing partners, and posting the partner panel to any channel',
        '+ Partner stats: how many partners, how many requests are waiting, and how many members the partners have in total',
        '+ The Partners button was added to the phone dock',
        '+ Animations: cards flip in in 3D, an accepted card flies away, a rejected one shakes, a spinning neon ring around partner icons',
        '+ Blurred cross-fade between pages, a ripple effect on buttons when tapped',
        '* Accepting or rejecting on Discord still updates the card as before',
      ],
    },
  },
  {
    verzio: '2.28.0',
    cim: 'ULTRA vezérlőpult',
    privatValtozasok: [
      '+ Lebegő dokk telefonon (mint az iPhone-on): Áttekintő, Általános, Emeletek, Lapok és Menü egy érintésre',
      '+ Dinamikus sziget: a „Mentve” értesítés fent ugrik elő egy fekete kapszulában, és konfetti robban',
      '+ Mozgó aurora a háttérben, finom filmszemcse, és egy neon csík a tetején, ami görgetéskor töltődik',
      '+ Reflektor a kártyákon: ahol a mutató van, ott felgyúl a fény; rámutatáskor forgó neon keret',
      '+ 3D döntés a szám-csempéken, forgó színes gyűrű a szerver ikonja körül, csillanó gombok, csillogó címek',
    ],
    en: {
      cim: 'ULTRA dashboard',
      privatValtozasok: [
        '+ Floating dock on phones (like on iPhone): Overview, General, Floors, Forms and Menu in one tap',
        '+ Dynamic island: the "Saved" notice pops out at the top in a black pill, with confetti',
        '+ Moving aurora in the background, subtle film grain, and a neon bar at the top that fills as you scroll',
        '+ Spotlight on cards: light follows the pointer; a spinning neon border on hover',
        '+ 3D tilt on number tiles, a spinning colour ring around the server icon, shining buttons, shimmering titles',
      ],
    },
  },
  {
    verzio: '2.27.1',
    cim: 'Javítva: a TGF csatorna törlése',
    privatValtozasok: [
      '* A TGF csatorna most akkor is törlődik, ha a bot közben újraindul vagy a telefon elaltatja: a törlést elmenti, és induláskor befejezi',
      '+ Ha nem sikerül törölni, háromszor újrapróbálja, utána a csatornába és a naplóba is kiírja az okát, és ad egy „Törlés újra” gombot',
    ],
    en: {
      cim: 'Fixed: deleting the TGF channel',
      privatValtozasok: [
        '* The TGF channel is now deleted even if the bot restarts or the phone puts it to sleep: the deletion is saved and finished on startup',
        '+ If deleting fails, it retries three times, then writes the reason to the channel and the log, with a "Delete again" button',
      ],
    },
  },
  {
    verzio: '2.27.0',
    cim: 'Buborékos vezérlőpult, animációkkal mindenhol',
    privatValtozasok: [
      '+ iOS-szerű buborék stílus: áttetsző, homályosított, nagyon kerek panelek fényes felső éllel, kapszula alakú gombok és mezők',
      '+ Animáció mindenhol: oldalváltáskor egymás után beugranak a panelek és a mezők, a számok felpörögnek, az oszlopok kinőnek, a grafikon vonala kirajzolódik, a város tornyai felemelkednek',
      '+ Rugós mozgás: a kártyák rámutatáskor kiemelkednek, megnyomásra benyomódnak, a kapcsolók ugranak, a menü elemei beúsznak',
      '+ A „bot fut” lámpa pulzál, a PENTHOUSE felirat csillog, a szám-csempék ikonjai lebegnek',
      '! Ha a telefonon be van kapcsolva a csökkentett mozgás, az animációk kikapcsolnak',
    ],
    en: {
      cim: 'Bubbly dashboard, with animation everywhere',
      privatValtozasok: [
        '+ iOS-like bubble style: translucent, blurred, very rounded panels with a bright top edge, pill-shaped buttons and fields',
        '+ Animation everywhere: panels and fields pop in one after another, numbers count up, bars grow, the chart line draws itself, the city towers rise',
        '+ Springy motion: cards lift on hover and press in when tapped, switches bounce, menu items slide in',
        '+ The "bot running" light pulses, the PENTHOUSE title shimmers, the tile icons float',
        '! If reduced motion is on in the device settings, animations turn off',
      ],
    },
  },
  {
    verzio: '2.26.1',
    cim: 'QR kód az áttekintőn is',
    privatValtozasok: [
      '+ Az áttekintő „Megnyitás másik eszközön” kártyáján is ott a QR kód: a másik telefon kamerájával beolvasva rögtön megnyílik a vezérlőpult',
      '+ Ha a QR kódhoz kellő csomag hiányzik, a kártya kiírja, mit kell futtatni',
    ],
    en: {
      cim: 'QR code on the overview too',
      privatValtozasok: [
        '+ The "Open on another device" card on the overview now has the QR code too: scan it with the other phone camera to open the dashboard',
        '+ If the package for the QR code is missing, the card says what to run',
      ],
    },
  },
  {
    verzio: '2.26.0',
    cim: 'Modernebb vezérlőpult',
    privatValtozasok: [
      '+ Új, modern kinézet: üveghatású panelek, új betűtípus (Plus Jakarta Sans), színátmenetes gombok, kapcsolók és számok',
      '+ Az áttekintőn napszaknak megfelelő köszönés, a szám-csempéken ikonok és színes fények',
      '+ Szebb menü: kiemelt ikonok, a kiválasztott oldal lila-türkiz színátmenettel',
      '+ Finom beúszó animáció oldalváltáskor (kikapcsol, ha a telefonon csökkentett mozgás van beállítva)',
    ],
    en: {
      cim: 'More modern dashboard',
      privatValtozasok: [
        '+ New modern look: glass panels, a new font (Plus Jakarta Sans), gradient buttons, switches and numbers',
        '+ Greeting by time of day on the overview, icons and colour glows on the number tiles',
        '+ Nicer menu: highlighted icons, the current page in a purple-cyan gradient',
        '+ Soft fade-in when switching pages (off if reduced motion is set on the device)',
      ],
    },
  },
  {
    verzio: '2.25.0',
    cim: 'Vezérlőpult másik eszközről is',
    privatValtozasok: [
      '+ A vezérlőpult most már másik gépről vagy telefonról is megnyitható, ha ugyanazon a Wi-Fi-n van, mint a bot telefonja (ugyanazzal a jelszóval)',
      '+ Az áttekintőn és az Általános oldalon kiírja a címet (pl. http://192.168.1.37:3000), másolás gombbal, az Általános oldalon QR kóddal is',
      '+ Új parancs: /vezerlopult (csak tulajok) – privátban megmutatja a vezérlőpult linkjét',
      '+ Az Általános oldalon ki-be kapcsolható: „Más eszközről is elérhető a vezérlőpult”',
      '! Frissítés után futtasd az „npm install” parancsot (új csomag a QR kódhoz)',
    ],
    en: {
      cim: 'Dashboard from other devices too',
      privatValtozasok: [
        '+ The dashboard can now be opened from another computer or phone on the same Wi-Fi as the bot phone (with the same password)',
        '+ The overview and the General page show the address (e.g. http://192.168.1.37:3000) with a copy button, and a QR code on the General page',
        '+ New command: /dashboard (owners only) – privately shows the dashboard link',
        '+ It can be turned on or off on the General page: "Dashboard reachable from other devices"',
        '! After updating, run "npm install" (new package for the QR code)',
      ],
    },
  },
  {
    verzio: '2.24.0',
    cim: 'A vezérlőpult áttekintője az új funkciókhoz igazítva',
    privatValtozasok: [
      '+ Az áttekintő oldal városa most az emeletek top 5 lakóját mutatja: minél magasabb a szint, annál magasabb a torony és több ablak ég',
      '+ Új panelek az áttekintőn: 🏙️ Emeletek (top 5), 📋 Jelentkezések (váró lapok, folyamatban lévő TGF-ek), 🎂 Születésnapok, 🛡️ Csapat (7 nap, inaktívak, ki AFK)',
      '+ Kiírja, hány tag lakik az emeleteken, és hányan vannak most VC-ben',
    ],
    en: {
      cim: 'Dashboard overview updated for the new features',
      privatValtozasok: [
        '+ The overview city now shows the top 5 on the floors: the higher the level, the taller the tower and the more windows light up',
        '+ New overview panels: 🏙️ Floors (top 5), 📋 Applications (waiting forms, TGFs in progress), 🎂 Birthdays, 🛡️ Team (7 days, inactive, who is AFK)',
        '+ Shows how many members live on the floors and how many are in voice right now',
      ],
    },
  },
  {
    verzio: '2.23.0',
    cim: 'Emeletek, AFK, születésnapok és csapat-statisztika',
    valtozasok: [
      '+ Emeletek: chatelésért és VC-ben töltött időért XP jár, így léptek feljebb Lobbyból egészen a PENTHOUSE-ig',
      '+ Szintlépéskor a bot neon képpel gratulál, és a beállított szinteken új rangot kaptok',
      '+ /rang: neon kártya a szintedről, XP csíkkal és helyezéssel · /top: a 10 legmagasabb emeleten lakó',
      '+ /afk: ha valaki megpingel, a bot szól, hogy nem vagy itt. Ha írsz, automatikusan visszajössz',
      '+ /szulinap beallit: add meg a születésnapod, és aznap felköszöntünk neon képpel és egy napos ranggal',
      '+ /szulinap lista: közelgő születésnapok',
    ],
    privatValtozasok: [
      '+ /csapat-stat (csak tulajok): ki mennyi ticketet zárt le és vett át, hány figyelmeztetést adott, mennyit írt és volt VC-ben',
      '+ Új menüpont a vezérlőpulton: 🏙️ Emeletek és csapat (szintlépés csatorna, rangok szintenként, csapat rangok, AFK, születésnap)',
    ],
    en: {
      cim: 'Floors, AFK, birthdays and team stats',
      valtozasok: [
        '+ Floors: you get XP for chatting and time in voice, climbing from the Lobby all the way up to the PENTHOUSE',
        '+ On level-up the bot congratulates you with a neon image, and you get new roles at the chosen levels',
        '+ /rank: a neon card with your level, XP bar and rank · /leaderboard: the top 10',
        '+ /afk: if someone pings you, the bot tells them you are away. When you write, you are back automatically',
        '+ /birthday set: save your birthday, and we celebrate you on the day with a neon image and a role for the day',
        '+ /birthday list: upcoming birthdays',
      ],
      privatValtozasok: [
        '+ /team-stats (owners only): tickets closed and claimed, warnings given, messages and voice time per team member',
        '+ New dashboard page: 🏙️ Floors and team (level-up channel, roles per level, team roles, AFK, birthdays)',
      ],
    },
  },
  {
    verzio: '2.22.0',
    cim: 'Jelentkezés: TGF csatorna elfogadás után',
    valtozasok: [
      '+ Ha elfogadják a lapodat, nyílik neked egy saját TGF csatorna, ahol a csapat beszél veled',
      '+ A rangot csak a sikeres TGF után kapod meg, erről privát üzenetet is kapsz',
    ],
    privatValtozasok: [
      '+ A lap elfogadása már nem ad rangot: a bot nyit egy ticket-szerű 🎤•tgf-név csatornát a jelentkezőnek és a lapokat látó rangoknak',
      '+ A TGF csatornában: „Sikeres TGF – rang megadása” vagy „Sikertelen TGF” (indokkal), utána a csatorna 10 mp múlva törlődik',
      '+ A #tgf-lapok kártyáján látszik, hol tart a jelentkezés (TGF folyamatban / sikeres / sikertelen)',
      '+ A vezérlőpulton megadható, melyik kategóriába nyíljanak a TGF csatornák',
    ],
    en: {
      cim: 'Applications: TGF channel after acceptance',
      valtozasok: [
        '+ If your application is accepted, you get your own TGF channel where the team talks to you',
        '+ You only get the role after a passed TGF, and you get a DM about it',
      ],
      privatValtozasok: [
        '+ Accepting an application no longer gives the role: the bot opens a ticket-like 🎤•tgf-name channel for the applicant and the reviewer roles',
        '+ In the TGF channel: "TGF passed – give role" or "TGF failed" (with a reason), then the channel is deleted after 10 seconds',
        '+ The card in #tgf-lapok shows where the application is (TGF in progress / passed / failed)',
        '+ The dashboard lets you choose the category for TGF channels',
      ],
    },
  },
  {
    verzio: '2.21.1',
    cim: 'Jelentkezési lapok csatorna beállítva',
    privatValtozasok: [
      '+ A jelentkezési lapok alapból a #tgf-lapok csatornába mennek',
    ],
    en: {
      cim: 'Applications channel set',
      privatValtozasok: [
        '+ Application forms now go to the #tgf-lapok channel by default',
      ],
    },
  },
  {
    verzio: '2.21.0',
    cim: 'Admin / moderátor jelentkezés',
    valtozasok: [
      '+ Mostantól jelentkezhetsz a csapatba moderátornak vagy adminnak: kattints a gombra a jelentkezés panelen, és töltsd ki az űrlapot',
      '+ Az eredményről privát üzenetet kapsz, az elfogadott jelentkezőket a bot az eredmények csatornában is kihirdeti',
    ],
    privatValtozasok: [
      '+ A kitöltött lapok a beállított zárt csatornába mennek (pl. #tgf-lapok), ott Elfogadás / Elutasítás gombbal bírálhatók el',
      '+ A lapokat csak a tulajok látják, plusz azok a rangok, amiket a tulajok megadnak: /lapok-latja és /lapok-nem-latja, vagy a vezérlőpulton',
      '+ Új menüpont a vezérlőpulton: 📋 Jelentkezések (csatornák, rangok, újrajelentkezési idő)',
      '+ A panelt a /jelentkezes-panel paranccsal lehet kirakni',
    ],
    en: {
      cim: 'Admin / moderator applications',
      valtozasok: [
        '+ You can now apply to join the team as a moderator or admin: click the button on the application panel and fill in the form',
        '+ You get a DM about the result, and accepted applicants are announced in the results channel',
      ],
      privatValtozasok: [
        '+ Filled-in forms go to the chosen private channel (e.g. #tgf-lapok), where they can be accepted or rejected with buttons',
        '+ Only the owners can see the forms, plus the roles the owners add: /applications-viewer-add and /applications-viewer-remove, or on the dashboard',
        '+ New dashboard page: 📋 Applications (channels, roles, re-apply wait time)',
        '+ Post the panel with /application-panel',
      ],
    },
  },
  {
    verzio: '2.20.1',
    cim: 'Kétnyelvű partner panel',
    valtozasok: [
      '+ A partnerség panel magyarul és angolul is kiírja a szöveget, és a gomb is kétnyelvű lett',
    ],
    en: {
      cim: 'Bilingual partner panel',
      valtozasok: [
        '+ The partnership panel now shows its text in both Hungarian and English, and the button is bilingual too',
      ],
    },
  },
  {
    verzio: '2.20.0',
    cim: 'Az ideiglenes szobák új kinézetet kaptak',
    valtozasok: [
      '+ A szobakezelő panel a szerver neon stílusát kapta: lila keret, „Saját szoba” kép és ╭ ┊ ╰ jeles lista',
      '+ Az új szobák neve: 🏠︱Név szobája',
      '+ Zárt szobánál a panel pinkre vált, így elsőre látszik, hogy be van zárva',
    ],
    en: {
      cim: 'Temporary rooms got a new look',
      valtozasok: [
        '+ The room control panel got the server neon style: purple border, a "Your own room" image and a ╭ ┊ ╰ list',
        '+ New rooms are named: 🏠︱Name\'s room',
        '+ When a room is locked the panel turns pink, so you can see it at a glance',
      ],
    },
  },
  {
    verzio: '2.19.1',
    cim: 'Javítva: Szoba létrehozása',
    valtozasok: [
      '* A „Szoba létrehozása” csatorna akkor is működik, ha át lett nevezve vagy újra lett csinálva',
          ],
    privatValtozasok: [
      '+ Ha a bot nem tud szobát csinálni (pl. hiányzó jog miatt), a naplóba beírja, mi a baj',
      '+ Ha nem találja a létrehozó csatornát, a naplóban szól, hol kell beállítani',
    ],
    en: {
      cim: 'Fixed: Create a room',
      valtozasok: [
        '* The "Create a room" channel works even after it was renamed or recreated',
        '+ New rooms are named to match the server style: 🔊︱Name\'s room',
      ],
      privatValtozasok: [
        '+ If the bot cannot create a room (e.g. missing permission), it writes the reason to the log',
        '+ If it cannot find the create channel, the log tells you where to set it',
      ],
    },
  },
  {
    verzio: '2.19.0',
    cim: 'Játékos részek szünetelnek',
    valtozasok: [
      '- A csapatkereső (/lfg), a Most játszik panel és a játékrangok egyelőre szünetelnek, mert valami újon dolgozunk',
    ],
    privatValtozasok: [
      '+ Új kapcsoló a vezérlőpulton (Általános): „Játékos részek”, ezzel bármikor visszakapcsolhatók, a kód megmaradt',
      '! A kikapcsolt részek beállításai és a játéktornyok nem látszanak a vezérlőpulton',
    ],
    en: {
      cim: 'Game features paused',
      valtozasok: [
        '- The group finder (/lfg), the Now playing panel and game roles are paused for now, because we are working on something new',
      ],
      privatValtozasok: [
        '+ New switch on the dashboard (General): "Game features", turn them back on any time, the code is kept',
        '! Settings for the paused parts and the game towers are hidden on the dashboard',
      ],
    },
  },
  {
    verzio: '2.18.0',
    cim: 'Üdvözlő csatorna a vezérlőpulton',
    privatValtozasok: [
      '+ A vezérlőpulton (Általános oldal) kiválaszthatod, melyik csatornába küldje a bot az üdvözlő és búcsú üzeneteket',
      '+ Az előnézet fölött látod, melyik csatornába megy az üdvözlés, és figyelmeztet, ha nincs kiválasztva',
      '! Csatornaváltás után mentsd el, majd indítsd újra a botot a vezérlőpulton',
    ],
    en: {
      cim: 'Welcome channel on the dashboard',
      privatValtozasok: [
        '+ On the dashboard (General page) you can choose which channel gets the welcome and goodbye messages',
        '+ Above the preview you can see where the welcome goes, with a warning if no channel is selected',
        '! After changing the channel, save and restart the bot from the dashboard',
      ],
    },
  },
  {
    verzio: '2.17.1',
    cim: 'Rendbe tett üdvözlő üzenet',
    valtozasok: [
      '+ Az üdvözlő üzenet címe: „Üdv a PENTHOUSE-ban!”, az angol rész pedig „Welcome to PENTHOUSE!”',
      '- Az üdvözlésből kikerült a fiók kora és a csatlakozás ideje (a naplóban továbbra is látszik)',
    ],
    privatValtozasok: [
      '+ A vezérlőpulton a teljes üdvözlést látod előnézetben, címmel, mindkét nyelvvel, linkekkel és a képpel, és gépelés közben frissül',
      '+ Új beállítás: az üdvözlés címe ({server} = a szerver neve)',
    ],
    en: {
      cim: 'Fixed welcome message',
      valtozasok: [
        '+ The welcome title is now "Üdv a PENTHOUSE-ban!", and the English part says "Welcome to PENTHOUSE!"',
        '- Account age and join time were removed from the welcome (still shown in the log)',
      ],
      privatValtozasok: [
        '+ The dashboard previews the whole welcome: title, both languages, links and the image, updating as you type',
        '+ New setting: welcome title ({server} = server name)',
      ],
    },
  },
  {
    verzio: '2.17.0',
    cim: 'A vezérlőpult új, Penthouse neon kinézetet kapott',
    privatValtozasok: [
      '+ Új lila-türkiz neon színek a vezérlőpulton, ugyanúgy, mint a szerveren és az üdvözlő képen',
      '+ Új animált háttér: úszó lila, türkiz és pink köd, rács, pislákoló csillagok és neon ablakos város',
      '+ Az Általános oldalon élőben látod, hogyan néz ki az üdvözlő kép',
      '+ Új „PH” ikon, ha a vezérlőpult a telefon kezdőképernyőjén van',
    ],
    en: {
      cim: 'The dashboard got a new Penthouse neon look',
      privatValtozasok: [
        '+ New purple-cyan neon colors on the dashboard, matching the server and the welcome image',
        '+ New animated background: drifting purple, cyan and pink haze, a grid, twinkling stars and a neon-lit city',
        '+ The General page shows a live preview of the welcome image',
        '+ New "PH" icon when the dashboard is on your phone home screen',
      ],
    },
  },
  {
    verzio: '2.16.0',
    cim: 'Új üdvözlés képpel, magyarul és angolul',
    valtozasok: [
      '+ Az új tagokat egy saját, lila-türkiz kép fogadja a nevükkel és azzal, hányadik tagok',
      '+ Az üdvözlés magyarul és angolul is megjelenik, a szabályok és a rangválasztó csatorna linkjével',
    ],
    privatValtozasok: [
      '+ A vezérlőpulton beállítható a rangválasztó csatorna, és ki-be kapcsolható az üdvözlő kép',
      '! Frissítés után futtasd az "npm install" parancsot, mert a képhez új csomag kell',
    ],
    en: {
      cim: 'New welcome with an image, in Hungarian and English',
      valtozasok: [
        '+ New members are greeted with a purple-cyan image showing their name and member number',
        '+ The welcome is shown in both Hungarian and English, with links to the rules and roles channels',
      ],
      privatValtozasok: [
        '+ The roles channel can be set on the dashboard, and the welcome image can be turned on or off',
        '! After updating, run "npm install", because the image needs a new package',
      ],
    },
  },
  {
    verzio: '2.15.0',
    cim: 'Animált háttér a vezérlőpulton',
    privatValtozasok: [
      '+ Animált éjszakai háttér: pislákoló csillagok, hold, hullócsillag és egy város, ahol lassan fel-le kapcsolnak az ablakok',
      '+ Görgetéskor a város finoman elmozdul, a panelek áttetszők lettek',
      '+ A belépőoldal is megkapta az új hátteret',
      '! Telefonkímélő: háttérbe tett lapon megáll, és ha a telefonon be van kapcsolva a „kevesebb animáció”, álló képet mutat',
    ],
    en: {
      cim: 'Animated dashboard background',
      privatValtozasok: [
        '+ Animated night background: twinkling stars, moon, shooting stars and a city whose windows slowly switch on and off',
        '+ The city moves gently when you scroll, and the panels became see-through',
        '+ The login page got the new background too',
        '! Battery friendly: it stops on a hidden tab, and shows a still image when "reduce motion" is on',
      ],
    },
  },
  {
    verzio: '2.14.0',
    cim: 'Vezérlőpult: bejelentés, tagkereső, grafikonok',
    privatValtozasok: [
      '+ Bejelentés küldése a vezérlőpultról, színválasztással és Discord-szerű előnézettel',
      '+ Tagkereső: név alapján megkeresi a tagot, és mutatja, mióta tag, ki hívta meg, milyen rangjai és figyelmeztetései vannak',
      '+ Grafikonok: taglétszám az elmúlt 30 napban és új ticketek naponta (a bot naponta feljegyzi a taglétszámot)',
      '+ Biztonsági mentés: a beállítások, parancsok és időzített üzenetek letölthetők és visszatölthetők',
      '+ A vezérlőpult a telefon kezdőképernyőjére tehető, és alkalmazásként nyílik meg',
    ],
    en: {
      cim: 'Dashboard: announcements, member lookup, charts',
      privatValtozasok: [
        '+ Send announcements from the dashboard, with a color choice and a Discord-style preview',
        '+ Member lookup: find a member by name and see when they joined, who invited them, their roles and warnings',
        '+ Charts: member count over the last 30 days and new tickets per day (the bot notes the member count daily)',
        '+ Backup: settings, commands and scheduled messages can be downloaded and restored',
        '+ The dashboard can be added to the phone home screen and opens like an app',
      ],
    },
  },
  {
    verzio: '2.13.0',
    cim: 'Megújult vezérlőpult',
    privatValtozasok: [
      '+ Új kinézet: oldalsó menü, telefonon lenyíló, gépen mindig látszik',
      '+ Áttekintő kezdőlap: élő látkép arról, ki mivel játszik, taglétszám, ticketek, moderáció, bump és meghívások',
      '+ Keresés a beállítások között, a találatra kattintva oda ugrik',
      '+ Discord-szerű előnézet az üdvözlő szöveghez, az egyedi parancsokhoz és az időzített üzenetekhez',
      '+ „Küldés most” gomb az időzített üzenetekhez, kipróbáláshoz',
      '+ Napló oldal: a bot üzenetei és hibái a Termux nélkül is láthatók',
      '+ A módosított mezők megjelölve, egy kattintással visszaállíthatók',
    ],
    en: {
      cim: 'Redesigned dashboard',
      privatValtozasok: [
        '+ New look: side menu, slides in on phones, always visible on computers',
        '+ Overview home page: a live skyline of who is playing what, members, tickets, moderation, bump and invites',
        '+ Search settings, tap a result to jump to it',
        '+ Discord-style preview for the welcome text, custom commands and scheduled messages',
        '+ "Send now" button for scheduled messages, to try them out',
        '+ Log page: the bot messages and errors are visible without Termux',
        '+ Changed fields are marked and can be undone with one tap',
      ],
    },
  },
  {
    verzio: '2.12.1',
    cim: 'Tisztább napló',
    privatValtozasok: [
      '- Eltűnt a felesleges "MaxListenersExceededWarning" figyelmeztetés a naplóból',
    ],
    en: {
      cim: 'Cleaner log',
      privatValtozasok: [
        '- Removed the needless "MaxListenersExceededWarning" from the log',
      ],
    },
  },
  {
    verzio: '2.12.0',
    cim: 'Vezérlőpult, Most játszik panel és új extrák',
    valtozasok: [
      '+ Most játszik panel: egy üzenet mutatja, ki játszik éppen CS2-t, Valorantot, Minecraftot, GTA V-öt vagy Robloxot',
      '+ "Csatlakoznék" gomb a panelen: egy kattintással szólhatsz a játszóknak, hogy beszállnál',
      '+ /info: a szerver saját parancsai (pl. /info ip), gépelés közben a bot javasol',
      '+ Időzített üzenetek: a bot a megadott napokon és időben magától kiírja a bejelentéseket',
      '+ Számláló csatornák: a csatorna neve magától mutatja a taglétszámot, az online tagokat vagy a játszókat',
    ],
    privatValtozasok: [
      '+ Webes vezérlőpult: a beállítások a telefon böngészőjéből kattintással módosíthatók (.env: DASHBOARD_PASSWORD)',
      '+ Az egyedi parancsokat és az időzített üzeneteket a vezérlőpulton lehet létrehozni, újraindítás nélkül élnek',
      '! A Most játszik panelhez a Discord fejlesztői oldalán be kell kapcsolni a PRESENCE INTENT-et',
    ],
    en: {
      cim: 'Dashboard, now playing panel and new extras',
      valtozasok: [
        '+ Now playing panel: one message shows who is playing CS2, Valorant, Minecraft, GTA V or Roblox right now',
        '+ "I would join" button on the panel: let the players know with one click that you want in',
        '+ /info: the server\'s own commands (e.g. /info ip), the bot suggests while you type',
        '+ Scheduled messages: the bot posts announcements by itself on the chosen days and times',
        '+ Counter channels: the channel name shows the member count, online members or players by itself',
      ],
      privatValtozasok: [
        '+ Web dashboard: change the settings with clicks from your phone browser (.env: DASHBOARD_PASSWORD)',
        '+ Custom commands and scheduled messages are created on the dashboard and work without a restart',
        '! The now playing panel needs PRESENCE INTENT turned on in the Discord developer portal',
      ],
    },
  },
  {
    verzio: '2.11.0',
    cim: 'Meghívás-követő és partnerrendszer',
    valtozasok: [
      '+ Meghívás-követő: a bot látja, ki kit hívott meg, /invites és /invitetop ranglista',
      '+ Partnerség: a partner panelen más szerverek kérhetnek partnerséget, /partners lista',
    ],
    privatValtozasok: [
      '+ Jutalomrangok adott számú meghívás után (settings.js: invites.rewards)',
      '+ Partnerkérelmek elbírálása gombokkal, a meghívót a bot ellenőrzi',
      '! A meghívók olvasásához a botnak "Szerver kezelése" jog kell: nyisd meg újra a meghívó linket',
    ],
    en: {
      cim: 'Invite tracker and partner system',
      valtozasok: [
        '+ Invite tracker: the bot sees who invited whom, /invites and /invitetop leaderboard',
        '+ Partnerships: other servers can request a partnership on the partner panel, /partners list',
      ],
      privatValtozasok: [
        '+ Reward roles after a number of invites (settings.js: invites.rewards)',
        '+ Partner requests reviewed with buttons, the bot checks the invite',
        '! Reading invites needs the "Manage Server" permission: open the invite link again',
      ],
    },
  },
  {
    verzio: '2.10.0',
    cim: 'Bump-emlékeztető',
    valtozasok: [
      '+ A bot megköszöni a DISBOARD bumpot, és 2 óra múlva szól, hogy újra lehet bumpolni',
      '+ /bumps: ranglista arról, ki bumpolt a legtöbbet, és mikor jön a következő bump',
    ],
    en: {
      cim: 'Bump reminder',
      valtozasok: [
        '+ The bot thanks you for the DISBOARD bump and reminds everyone 2 hours later that it is time to bump again',
        '+ /bumps: leaderboard of who bumped the most, and when the next bump is',
      ],
    },
  },
  {
    verzio: '2.9.1',
    cim: 'Sapphire bot engedélyezve',
    privatValtozasok: [
      '! A Sapphire bot megbízható lett, a védelem nem lép közbe, amikor rangot ad az új tagoknak',
    ],
    en: {
      cim: 'Sapphire bot allowed',
      privatValtozasok: [
        '! The Sapphire bot is now trusted, the protection does not step in when it gives roles to new members',
      ],
    },
  },
  {
    verzio: '2.9.0',
    cim: 'Erős szervervédelem',
    valtozasok: [
      '+ Raid- és spamvédelem: a szerver mostantól automatikusan védekezik a támadások ellen',
    ],
    privatValtozasok: [
      '+ Raidvédelem: tömeges belépésnél raid mód, az új belépők némítása (kirúgás nélkül), riasztás a tulajnak',
      '+ Spamvédelem: üzenetáradat és tömeges pingelés esetén törlés és némítás',
      '+ Szigorú anti-nuke: a Founder és Ügyfélszolgálat rang alatt (és minden idegen botnál) semmilyen szervermódosítás nem engedélyezett, a bot azonnal visszacsinálja és büntet',
      '+ Nem engedélyezett botok kirúgása, veszélyes jogok és rangok automatikus visszavonása',
      '+ /security: állapot, megbízható lista, raid mód, zárolás',
      '! FONTOS: a bot rangja legyen a legfelső, a megbízható adminokat vedd fel a /security whitelist-add paranccsal',
    ],
    en: {
      cim: 'Strong server protection',
      valtozasok: [
        '+ Raid and spam protection: the server now defends itself against attacks automatically',
      ],
      privatValtozasok: [
        '+ Raid protection: raid mode on mass joins, new joiners timed out (no kicks), alert to the owner',
        '+ Spam protection: deletes and times out on message floods and mass mentions',
        '+ Strict anti-nuke: below the Founder and Support roles (and for every other bot) no server change is allowed, the bot reverts it and punishes immediately',
        '+ Unapproved bots are kicked, dangerous permissions and roles are reverted automatically',
        '+ /security: status, trusted list, raid mode, lockdown',
        '! IMPORTANT: put the bot role at the top and add trusted admins with /security whitelist-add',
      ],
    },
  },
  {
    verzio: '2.8.0',
    cim: 'Minden funkció megújult',
    valtozasok: [
      '+ Javaslatdoboz: sorszám, állapot, "Átgondolás alatt" döntés és beszélgetőszál minden ötlethez',
      '+ Klipfal: /cliptop toplista az elmúlt 7 vagy 30 nap legjobb klipjeivel, és kommentszál minden kliphez',
      '+ Rangválasztó: lenyíló menü és "csak egy választható" mód',
      '+ Saját hangszobák: elrejtés, tulajdonjog átadása és állapotkijelzés a panelen',
      '+ Szebb üdvözlés és búcsúüzenet, kategorizált /help, új /userinfo parancs',
    ],
    privatValtozasok: [
      '+ Moderáció: /warn, /warnings, /clearwarns, sorszámozott esetek, automatikus némítás 3 figyelmeztetés után',
      '+ /purge egy tag üzeneteire szűrve, szebb moderációs napló és privát értesítés',
      '+ /changelog: előnézet Közzététel és Mégse gombbal, verziószám és kép',
      '+ /createcategory csatornákkal együtt, /createchannel leírással, lassított móddal és létszámmal',
      '! A beszélgetőszálakhoz új jog kell: nyisd meg újra a meghívó linket a README-ből',
    ],
    en: {
      cim: 'Every feature got an upgrade',
      valtozasok: [
        '+ Suggestion box: numbers, status, "under consideration" decision and a discussion thread for every idea',
        '+ Clip wall: /cliptop leaderboard with the best clips of the last 7 or 30 days, and a comment thread for every clip',
        '+ Role picker: dropdown menu and "only one" mode',
        '+ Personal voice rooms: hide, transfer ownership and a status display on the panel',
        '+ Nicer welcome and goodbye messages, grouped /help, new /userinfo command',
      ],
      privatValtozasok: [
        '+ Moderation: /warn, /warnings, /clearwarns, numbered cases, automatic timeout after 3 warnings',
        '+ /purge filtered to one member, nicer moderation log and DM notice',
        '+ /changelog: preview with Publish and Cancel buttons, version number and image',
        '+ /createcategory with channels inside, /createchannel with description, slowmode and user limit',
        '! Discussion threads need a new permission: open the invite link from the README again',
      ],
    },
  },
  {
    verzio: '2.7.0',
    cim: 'Megújult csapatkereső',
    valtozasok: [
      '+ Tartaléklista: ha a csapat tele van, beállhatsz tartaléknak, és ha valaki kilép, automatikusan bekerülsz',
      '+ A szervező elindíthatja a csapatot kevesebb emberrel, kivehet tagot és módosíthatja a létszámot',
      '+ Szebb kártya: játékonkénti szín, foglaltságjelző sáv és állapot',
      '! Indítás után a kártya aktív marad, az új tagok belépési jogot kapnak a hangszobához',
      '+ A ticketek, kártyák és panelek annak a nyelvén jelennek meg, aki létrehozta őket (magyar vagy angol)',
    ],
    en: {
      cim: 'Improved group finder',
      valtozasok: [
        '+ Reserve list: if the group is full, join as a reserve and get in automatically when someone leaves',
        '+ The host can start with fewer people, remove members and change the group size',
        '+ Nicer card: colour per game, progress bar and status',
        '! After starting, the card stays active and new members get access to the voice room',
        '+ Tickets, cards and panels appear in the language of whoever created them (Hungarian or English)',
      ],
    },
  },
  {
    verzio: '2.6.0',
    cim: 'Angol nyelv',
    valtozasok: [
      '+ A bot mostantól angolul is beszél: mindenkinek a saját Discord-nyelvén válaszol',
      '+ A parancsok neve és leírása is magyar vagy angol, a Discord nyelvétől függően',
    ],
    privatValtozasok: [
      '+ settings.js: language beállítás a közös üzenetek nyelvéhez (hu vagy en)',
      '! A parancsok alapneve angol lett, magyar Discordon a megszokott magyar nevek látszanak',
    ],
    en: {
      cim: 'English language',
      valtozasok: [
        "+ The bot now speaks English too: it replies in each member's own Discord language",
        '+ Command names and descriptions are in Hungarian or English, based on your Discord language',
      ],
      privatValtozasok: [
        '+ settings.js: language setting for shared messages (hu or en)',
        '! Commands now have English base names, Hungarian Discord still shows the Hungarian names',
      ],
    },
  },
  {
    verzio: '2.5.1',
    cim: 'Szebb ticketek',
    valtozasok: [
      '+ Áttekinthetőbb ticket üzenet: üdvözlés, adatok egy sorban és állapotjelzés',
      '+ Értesítést kapsz, amikor valaki a csapatból átveszi a ticketedet',
      '! A ticket csatorna leírása olvasható lett',
    ],
  },
  {
    verzio: '2.5.0',
    cim: 'Megújult ticket rendszer',
    valtozasok: [
      '+ Minden ticket sorszámot kap, pl. ticket-0042',
      '+ Nyitáskor a ticket típusától függő kérdéseket kapsz, így gyorsabban tudunk segíteni',
      '+ Ha egy ticketbe sokáig nem ír senki, a bot megkérdezi, kell-e még, és ha nem jön válasz, lezárja',
    ],
    privatValtozasok: [
      '+ /ticket-statisztika: átvételek, lezárások, átlagos átvételi és megoldási idő',
      '+ A ticket mentése böngészőben megnyitható HTML fájl lett',
      '! A ticket panelt érdemes újra kirakni a /ticket-panel paranccsal',
    ],
  },
  {
    verzio: '2.4.2',
    cim: 'PM2 beállítás',
    privatValtozasok: [
      '+ ecosystem.config.js: a bot PM2-vel stabilabban fut, összeomlás után magától újraindul',
      '+ Frissítés egy paranccsal: npm run update',
    ],
  },
  {
    verzio: '2.4.1',
    cim: 'A bot nem hoz létre csatornákat',
    privatValtozasok: [
      '! A bot többé nem hoz létre csatornát vagy kategóriát, csak megkeresi a meglévőket',
      '! A klipek, ötletek és ideiglenes szobák csatornáit azonosító alapján ismeri fel, átnevezés után is',
      '! A hangszobák a te kategóriádban és létrehozó csatornádban működnek',
    ],
  },
  {
    verzio: '2.4.0',
    cim: 'Klipfal és javaslatdoboz',
    valtozasok: [
      '+ /klip: oszd meg a legjobb játékklipedet, a többiek 🔥 reakcióval szavazhatnak',
      '+ Minden hétfőn este 6-kor kiderül, melyik lett a hét klipje',
      '+ /otlet: küldd be az ötleted, a többiek szavazhatnak rá, a csapat pedig válaszol',
    ],
  },
  {
    verzio: '2.3.0',
    cim: 'Csapatkereső és saját hangszobák',
    valtozasok: [
      '+ /lfg: keress csapatot, és ha megtelik, a bot privát hangszobát nyit nektek',
      '+ Saját hangszoba: lépj be a Szoba létrehozása csatornába',
      '+ A szobádat gombokkal átnevezheted, lezárhatod, és beállíthatod a létszámát',
    ],
  },
  {
    verzio: '2.2.0',
    cim: 'Tulaj parancsok',
    privatValtozasok: [
      '+ /createcategory: új kategória, kérhető csak egy rangnak látható',
      '+ /createchannel: új szöveges vagy hangcsatorna',
      '+ A privát frissítések mostantól ide kerülnek, a nyilvánosak a Changelogba',
    ],
  },
  {
    verzio: '2.1.0',
    cim: 'Automatikus changelog',
    valtozasok: [
      '+ A bot mostantól magától bejelenti a saját frissítéseit ebben a csatornában',
    ],
  },
  {
    verzio: '2.0.0',
    cim: 'Nagy frissítés',
    valtozasok: [
      '+ Ticket kategóriák, átvétel gomb és lezárási indok',
      '+ Rangválasztó panel a játékrangokhoz',
      '+ Moderációs parancsok és napló',
      '+ Üdvözlő üzenet és alaprang új tagoknak',
      '+ /help, /ping és /szerverinfo parancs',
      '! Rendezettebb felépítés és érthetőbb hibaüzenetek',
    ],
  },
];
