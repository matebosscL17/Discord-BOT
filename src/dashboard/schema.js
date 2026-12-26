// A vezérlőpulton állítható beállítások. Minden mező: path (a settings.js-beli útvonal), type, label [hu, en].
// Típusok: text, textarea, number, bool, select, channel, channels, role, roles, list, rewards, counters, pointrewards, datetime, paymethods, deliverymethods
// hidden: true = nem külön menüpont, hanem a "page" oldalon jelenik meg.
// live: true = a szakasz beállításai mentés után azonnal, újraindítás nélkül életbe lépnek.
const sections = [
  {
    id: 'general',
    label: ['⚙️ Általános', '⚙️ General'],
    fields: [
      { path: 'language', type: 'select', options: [['hu', 'Magyar'], ['en', 'English']], label: ['Közös üzenetek nyelve', 'Language of shared messages'] },
      { path: 'tailscaleName', type: 'text', max: 60, label: ['Tailscale név (a bot telefonjának neve a Tailscale-ben, pl. penthouse)', 'Tailscale name (the bot phone name in Tailscale, e.g. penthouse)'] },
      { path: 'autoUpdate.enabled', type: 'bool', label: ['🔄 Automatikus frissítés a GitHubról', '🔄 Automatic updates from GitHub'] },
      { path: 'autoUpdate.mode', type: 'select', options: [['auto', 'Magától frissít és újraindul / Update and restart'], ['notify', 'Csak szól, ha van új / Only notify']], label: ['🔄 Mit csináljon, ha van új verzió', '🔄 What to do when there is a new version'] },
      { path: 'autoUpdate.hours', type: 'number', min: 1, max: 48, label: ['🔄 Ennyi óránként nézze meg (újraindítás után él)', '🔄 Check every this many hours (after restart)'] },
      { path: 'dashboardRemote', type: 'bool', label: ['Vezérlőpult bárhonnan, interneten is (Cloudflare alagút)', 'Dashboard from anywhere, over the internet (Cloudflare tunnel)'] },
      { path: 'publicStatus', type: 'bool', label: ['Nyilvános állapotoldal (/allapot): bárki láthatja, hogy fut-e a bot és hány tag van', 'Public status page (/status): anyone can see if the bot runs and the member count'] },
      { path: 'dashboardLan', type: 'bool', label: ['Más eszközről is elérhető a vezérlőpult (ugyanazon a Wi-Fi-n)', 'Dashboard reachable from other devices (same Wi-Fi)'] },
      { path: 'status', type: 'text', max: 100, label: ['A bot állapota („Nézi: …”)', 'Bot status ("Watching …")'] },
      { path: 'logChannelId', type: 'channel', kind: 'text', label: ['Napló csatorna', 'Log channel'] },
      { path: 'welcomeChannelId', type: 'channel', kind: 'text', label: ['Üdvözlő csatorna (ide küldi az üdvözlést)', 'Welcome channel (where welcomes are sent)'] },
      { path: 'rulesChannelId', type: 'channel', kind: 'text', label: ['Szabályok csatorna (üdvözléshez)', 'Rules channel (for welcome)'] },
      { path: 'rolesChannelId', type: 'channel', kind: 'text', label: ['Rangválasztó csatorna (üdvözléshez)', 'Roles channel (for welcome)'] },
      { path: 'welcomeTitle', type: 'text', max: 200, label: ['Üdvözlés címe ({server} = a szerver neve)', 'Welcome title ({server} = server name)'] },
      { path: 'welcomeMessage', type: 'textarea', max: 1000, label: ['Üdvözlő szöveg magyarul ({user} = a tag)', 'Welcome text in Hungarian ({user} = member)'] },
      { path: 'welcomeMessageEn', type: 'textarea', max: 1000, label: ['Üdvözlő szöveg angolul', 'Welcome text in English'] },
      { path: 'welcomeImage', type: 'bool', label: ['Üdvözlő kép a tag nevével', 'Welcome image with the member name'] },
      { path: 'gameFeatures', type: 'bool', label: ['Játékos részek (csapatkereső, Most játszik, játékrangok)', 'Game features (group finder, now playing, game roles)'] },
      { path: 'goodbyeMessage', type: 'bool', label: ['Búcsúüzenet kilépéskor', 'Goodbye message when someone leaves'] },
    ],
  },
  {
    id: 'channels',
    label: ['📺 Csatornák és rangok', '📺 Channels and roles'],
    fields: [
      { path: 'clips.channelId', type: 'channel', kind: 'text', label: ['Klipfal csatorna', 'Clip wall channel'] },
      { path: 'suggestions.channelId', type: 'channel', kind: 'text', label: ['Ötletek csatorna', 'Suggestions channel'] },
      { path: 'tempVoice.categoryId', type: 'channel', kind: 'category', label: ['Ideiglenes szobák kategóriája', 'Temporary rooms category'] },
      { path: 'tempVoice.hubId', type: 'channel', kind: 'voice', label: ['Szoba létrehozása hangcsatorna', 'Create-a-room voice channel'] },
      { path: 'bump.channelId', type: 'channel', kind: 'text', label: ['Bump emlékeztető csatorna', 'Bump reminder channel'] },
      { path: 'bump.pingRoleId', type: 'role', label: ['Bump ping rang', 'Bump ping role'] },
      { path: 'invites.channelId', type: 'channel', kind: 'text', label: ['Meghívások csatorna', 'Invites channel'] },
      { path: 'partners.channelId', type: 'channel', kind: 'text', label: ['Partnerek csatorna', 'Partners channel'] },
      { path: 'partners.forumChannelId', type: 'channel', kind: 'forum', label: ['Partner fórum (ide kerül a partner szövege a szerver képével)', 'Partner forum (partner text with the server picture)'] },
      { path: 'partners.ourText', type: 'textarea', max: 2000, label: ['A mi partner szövegünk (ezt kapja meg a partner; üres = partner-szoveg.md)', 'Our partner text (sent to the partner; empty = partner-szoveg.md)'] },
      { path: 'partners.reviewChannelId', type: 'channel', kind: 'text', label: ['Partnerkérelmek csatorna', 'Partner requests channel'] },
      { path: 'partners.roleId', type: 'role', label: ['Partner rang', 'Partner role'] },
      { path: 'partners.minMembers', type: 'number', min: 0, max: 1000000, label: ['Partner szerver minimum taglétszám', 'Partner server minimum members'] },
      { path: 'ownerRoleIds', type: 'roles', label: ['Tulaj rangok', 'Owner roles'] },
    ],
  },
  {
    id: 'levels',
    label: ['🏙️ Emeletek és csapat', '🏙️ Floors and team'],
    fields: [
      { path: 'levels.enabled', type: 'bool', label: ['Emeletek (szintrendszer) bekapcsolva', 'Floors (levels) on'] },
      { path: 'levels.channelId', type: 'channel', kind: 'text', label: ['Szintlépések csatorna (üres = ahol írt)', 'Level-up channel (empty = where they wrote)'] },
      { path: 'levels.announce', type: 'bool', label: ['Szintlépések kiírása neon képpel', 'Announce level-ups with a neon image'] },
      { path: 'levels.rewards', type: 'rewards', unit: 'level', label: ['Rangok szintenként', 'Roles per level'] },
      { path: 'levels.stackRoles', type: 'bool', label: ['Minden elért rangot megtart (ki = csak a legmagasabbat)', 'Keep every reached role (off = only the highest)'] },
      { path: 'levels.penthouseLevel', type: 'number', min: 2, max: 500, label: ['Ettől a szinttől PENTHOUSE', 'PENTHOUSE from this level'] },
      { path: 'team.staffRoleIds', type: 'roles', label: ['Csapat rangok a /csapat-stat-hoz (üres = support, moderátor, admin)', 'Team roles for /team-stats (empty = support, moderator, admin)'] },
      { path: 'staffPanel.enabled', type: 'bool', live: true, label: ['🛎️ Csapat online panel (/csapat-panel, /szolgalat)', '🛎️ Team online panel (/staff-panel, /duty)'] },
      { path: 'staffPanel.autoOffHours', type: 'number', min: 1, max: 48, live: true, label: ['🛎️ Ennyi óra után magától kilépteti a szolgálatból', '🛎️ Auto off duty after this many hours'] },
      { path: 'staffPanel.showLastSeen', type: 'bool', live: true, label: ['🛎️ Látszódjon, mikor írt utoljára a nem elérhető csapattag', '🛎️ Show when away team members last wrote'] },
      { path: 'afk.enabled', type: 'bool', label: ['AFK (/afk) bekapcsolva', 'AFK (/afk) on'] },
      { path: 'birthdays.enabled', type: 'bool', label: ['Születésnapok (/szulinap) bekapcsolva', 'Birthdays (/birthday) on'] },
      { path: 'birthdays.channelId', type: 'channel', kind: 'text', label: ['Születésnapi köszöntés csatorna', 'Birthday greeting channel'] },
      { path: 'birthdays.roleId', type: 'role', label: ['Születésnapos rang (aznapra)', 'Birthday role (for the day)'] },
      { path: 'birthdays.hour', type: 'number', min: 0, max: 23, label: ['Hány órakor köszöntsön', 'Greeting hour'] },
    ],
  },
  {
    id: 'applications',
    label: ['📋 Jelentkezések', '📋 Applications'],
    fields: [
      { path: 'applications.enabled', type: 'bool', label: ['Admin / moderátor jelentkezés bekapcsolva', 'Admin / moderator applications on'] },
      { path: 'applications.channelId', type: 'channel', kind: 'text', label: ['Lapok csatorna (ide mennek a jelentkezések)', 'Applications channel (where forms go)'] },
      { path: 'applications.viewerRoleIds', type: 'roles', label: ['Ezek a rangok is látják és elbírálhatják a lapokat (a tulajok mindig)', 'These roles can also see and review applications (owners always can)'] },
      { path: 'applications.tgfCategoryId', type: 'channel', kind: 'category', label: ['TGF csatornák kategóriája (üres = a lapok csatorna kategóriája)', 'TGF channels category (empty = same as applications channel)'] },
      { path: 'applications.resultsChannelId', type: 'channel', kind: 'text', label: ['Eredmények csatorna (elfogadott jelentkezők)', 'Results channel (accepted applicants)'] },
      { path: 'applications.moderatorRoleId', type: 'role', label: ['Sikeres TGF után ezt a rangot kapja a moderátor', 'Moderators get this role after a passed TGF'] },
      { path: 'applications.adminRoleId', type: 'role', label: ['Sikeres TGF után ezt a rangot kapja az admin', 'Admins get this role after a passed TGF'] },
      { path: 'applications.windows.moderator.open', type: 'bool', live: true, label: ['🛡️ Moderátor jelentkezés nyitva', '🛡️ Moderator applications open'] },
      { path: 'applications.windows.moderator.from', type: 'datetime', live: true, label: ['🛡️ Moderátor: mikor nyíljon (üres = most)', '🛡️ Moderator: opens at (empty = now)'] },
      { path: 'applications.windows.moderator.until', type: 'datetime', live: true, label: ['🛡️ Moderátor: határidő (üres = nincs)', '🛡️ Moderator: deadline (empty = none)'] },
      { path: 'applications.windows.admin.open', type: 'bool', live: true, label: ['👑 Admin jelentkezés nyitva', '👑 Admin applications open'] },
      { path: 'applications.windows.admin.from', type: 'datetime', live: true, label: ['👑 Admin: mikor nyíljon (üres = most)', '👑 Admin: opens at (empty = now)'] },
      { path: 'applications.windows.admin.until', type: 'datetime', live: true, label: ['👑 Admin: határidő (üres = nincs)', '👑 Admin: deadline (empty = none)'] },
      { path: 'applications.cooldownDays', type: 'number', min: 0, max: 365, label: ['Elutasítás után ennyi nap múlva jelentkezhet újra', 'Days before re-applying after a rejection'] },
    ],
  },
  {
    id: 'tickets',
    label: ['🎫 Ticket és csapatkereső', '🎫 Tickets and group finder'],
    fields: [
      { path: 'ticketPanel.title', type: 'text', max: 200, label: ['Ticket panel címe', 'Ticket panel title'] },
      { path: 'ticketPanel.description', type: 'textarea', max: 1000, label: ['Ticket panel szövege', 'Ticket panel text'] },
      { path: 'ticketInactivity.remindHours', type: 'number', min: 1, max: 720, label: ['Emlékeztető ennyi óra csend után', 'Reminder after this many silent hours'] },
      { path: 'ticketInactivity.closeHours', type: 'number', min: 1, max: 720, label: ['Lezárás az emlékeztető után ennyi órával', 'Close this many hours after the reminder'] },
      { path: 'lfgExpiryHours', type: 'number', min: 1, max: 48, label: ['Csapatkereső kártya lejárata (óra)', 'Group finder card expiry (hours)'] },
      { path: 'lfgMaxReserves', type: 'number', min: 0, max: 20, label: ['Tartalékok száma kártyánként', 'Reserves per card'] },
    ],
  },
  {
    id: 'invites',
    label: ['📨 Meghívások', '📨 Invites'],
    fields: [
      { path: 'invites.enabled', type: 'bool', label: ['Meghívás-követő bekapcsolva', 'Invite tracker on'] },
      { path: 'invites.fakeAccountDays', type: 'number', min: 0, max: 365, label: ['Ennél fiatalabb fiók nem számít (nap)', 'Accounts younger than this do not count (days)'] },
      { path: 'invites.rewards', type: 'rewards', label: ['Jutalomrangok', 'Reward roles'] },
    ],
  },
  {
    id: 'automod',
    label: ['🧹 Automod és figyelmeztetés', '🧹 Automod and warnings'],
    live: true,
    fields: [
      { path: 'automod.links.enabled', type: 'bool', label: ['Linkszűrő: idegen Discord meghívók törlése', 'Link filter: delete invites to other servers'] },
      { path: 'automod.links.allowOwnInvites', type: 'bool', label: ['A saját szerver meghívója mindenhol mehet', 'Our own server invite is allowed everywhere'] },
      { path: 'automod.links.allowedChannelIds', type: 'channels', kind: 'text', label: ['Itt szabad idegen meghívót küldeni (a partner csatornák mindig)', 'Invites allowed here (partner channels always)'] },
      { path: 'automod.links.warn', type: 'bool', label: ['Meghívóért figyelmeztetés is jár', 'Also warn for an invite'] },
      { path: 'automod.words.enabled', type: 'bool', label: ['Csúnya szó szűrő', 'Bad word filter'] },
      { path: 'automod.words.warn', type: 'bool', label: ['Csúnya szóért figyelmeztetés is jár', 'Also warn for a bad word'] },
      { path: 'automod.words.list', type: 'list', label: ['Tiltott szavak (magyar és angol, ékezet nem számít)', 'Banned words (Hungarian and English, accents ignored)'] },
      { path: 'automod.scam.enabled', type: 'bool', label: ['🎣 Átverős link szűrő (hamis Discord / Steam / „free nitro”)', '🎣 Scam link filter (fake Discord / Steam / free nitro)'] },
      { path: 'automod.scam.action', type: 'select', options: [['timeout', 'Törlés + némítás / Delete + timeout'], ['delete', 'Csak törlés / Delete only'], ['kick', 'Törlés + kirúgás / Delete + kick'], ['ban', 'Törlés + kitiltás / Delete + ban']], label: ['🎣 Mit csináljon a küldővel (gyakran feltört fiók)', '🎣 What to do with the sender (often a hacked account)'] },
      { path: 'automod.scam.timeoutHours', type: 'number', min: 1, max: 672, label: ['🎣 Némítás hossza (óra)', '🎣 Timeout length (hours)'] },
      { path: 'automod.scam.extraDomains', type: 'list', maxItems: 200, label: ['🎣 Plusz tiltott oldalak (soronként egy, pl. valami-csalas.ru)', '🎣 Extra blocked sites (one per line)'] },
      { path: 'automod.scam.allowDomains', type: 'list', maxItems: 200, label: ['🎣 Ezekre az oldalakra soha ne szóljon (ha tévesen jelezne)', '🎣 Never flag these sites (if it flags by mistake)'] },
      { path: 'automod.spam.mentions.enabled', type: 'bool', label: ['📣 Tömeges említés szűrő', '📣 Mass mention filter'] },
      { path: 'automod.spam.mentions.max', type: 'number', min: 2, max: 50, label: ['📣 Ennyi említés már sok (különböző tagok és rangok)', '📣 This many mentions is too many'] },
      { path: 'automod.spam.mentions.warn', type: 'bool', label: ['📣 Tömeges említésért figyelmeztetés is jár', '📣 Also warn for mass mentions'] },
      { path: 'automod.spam.caps.enabled', type: 'bool', label: ['🔠 Csupa nagybetű szűrő', '🔠 All caps filter'] },
      { path: 'automod.spam.caps.percent', type: 'number', min: 50, max: 100, label: ['🔠 Ennyi % nagybetű már sok', '🔠 This % of capitals is too many'] },
      { path: 'automod.spam.caps.minLength', type: 'number', min: 4, max: 200, label: ['🔠 Csak ennél hosszabb üzenetnél nézze (betű)', '🔠 Only check messages longer than this (letters)'] },
      { path: 'automod.spam.emoji.enabled', type: 'bool', label: ['😵 Túl sok emoji szűrő', '😵 Too many emojis filter'] },
      { path: 'automod.spam.emoji.max', type: 'number', min: 3, max: 100, label: ['😵 Legfeljebb ennyi emoji egy üzenetben', '😵 Max emojis in one message'] },
      { path: 'automod.spam.duplicates.enabled', type: 'bool', label: ['🔁 Ismételt üzenet szűrő', '🔁 Repeated message filter'] },
      { path: 'automod.spam.duplicates.count', type: 'number', min: 2, max: 20, label: ['🔁 Ugyanaz az üzenet ennyiszer már spam', '🔁 Same message this many times is spam'] },
      { path: 'automod.spam.duplicates.seconds', type: 'number', min: 5, max: 600, label: ['🔁 Ennyi másodpercen belül', '🔁 Within this many seconds'] },
      { path: 'automod.spam.duplicates.timeoutMinutes', type: 'number', min: 0, max: 1440, label: ['🔁 Némítás ismételt üzenetért (perc, 0 = nincs)', '🔁 Timeout for repeating (minutes, 0 = none)'] },
      { path: 'automod.newAccounts.enabled', type: 'bool', label: ['Gyanús új fiók jelzése', 'Flag suspicious new accounts'] },
      { path: 'automod.newAccounts.days', type: 'number', min: 1, max: 90, label: ['Ennél fiatalabb fiók gyanús (nap)', 'Accounts younger than this are suspicious (days)'] },
      { path: 'automod.newAccounts.action', type: 'select', options: [['alert', 'Csak jelzés / Alert only'], ['timeout', 'Némítás, amíg át nem nézed / Timeout until reviewed']], label: ['Mit csináljon a bot', 'What the bot does'] },
      { path: 'automod.newAccounts.timeoutHours', type: 'number', min: 1, max: 672, label: ['Némítás hossza (óra)', 'Timeout length (hours)'] },
      { path: 'automod.newAccounts.channelId', type: 'channel', kind: 'text', label: ['Ide jön a jelzés gombokkal (üres = napló)', 'Alerts with buttons go here (empty = log)'] },
      { path: 'warnLadder.enabled', type: 'bool', label: ['Figyelmeztetés-lépcső bekapcsolva', 'Warning ladder on'] },
      { path: 'warnLadder.muteAt', type: 'number', min: 0, max: 50, label: ['Némítás minden ennyiedik figyelmeztetésnél (0 = ki)', 'Timeout at every Nth warning (0 = off)'] },
      { path: 'warnLadder.muteMinutes', type: 'number', min: 1, max: 40320, label: ['Némítás hossza (perc)', 'Timeout length (minutes)'] },
      { path: 'warnLadder.kickAt', type: 'number', min: 0, max: 50, label: ['Kirúgás ennyi figyelmeztetésnél (0 = ki)', 'Kick at this many warnings (0 = off)'] },
      { path: 'warnLadder.banAt', type: 'number', min: 0, max: 50, label: ['Kitiltás ennyi figyelmeztetésnél (0 = ki)', 'Ban at this many warnings (0 = off)'] },
    ],
  },
  {
    // A Shop oldal Beállítások fülén jelenik meg (nem külön menüpont).
    id: 'shop',
    label: ['🛍️ Shop', '🛍️ Shop'],
    live: true,
    hidden: true,
    page: 'shop',
    fields: [
      { path: 'shop.ordersChannelId', type: 'channel', kind: 'text', label: ['Rendelések csatorna (csak a csapat lássa!) – ide jönnek a rendelés kártyák', 'Orders channel (team only!) – order cards go here'] },
      { path: 'shop.vouchChannelId', type: 'channel', kind: 'text', label: ['Vouch csatorna – ide jönnek a csillagos értékelések', 'Vouch channel – star reviews go here'] },
      { path: 'shop.staffRoleIds', type: 'roles', label: ['Ezek a rangok kezelhetik a rendeléseket (a tulajok és a support mindig)', 'These roles can manage orders (owners and support always)'] },
      { path: 'shop.directOrder', type: 'bool', label: ['Közvetlen rendelés ticket nélkül (menü az árlista panel alatt)', 'Direct ordering without a ticket (menu under the price list)'] },
      { path: 'shop.paymentMethods', type: 'paymethods', label: ['Fizetési lehetőségek (ezt látja a vevő rendelés után)', 'Payment methods (shown to the buyer after ordering)'] },
      { path: 'shop.deliveryMethods', type: 'deliverymethods', label: ['Szállítási módok (az ára hozzáadódik a végösszeghez)', 'Delivery methods (price is added to the total)'] },
      { path: 'shop.maxOpenOrders', type: 'number', min: 1, max: 20, label: ['Ennyi kifizetetlen rendelése lehet egyszerre egy tagnak', 'Max unpaid orders per member at once'] },
      { path: 'shop.currency', type: 'text', max: 12, label: ['Pénznem (pl. Ft, €)', 'Currency (e.g. Ft, €)'] },
      { path: 'shop.panelTitle', type: 'text', max: 200, label: ['Árlista panel címe', 'Price list panel title'] },
      { path: 'shop.panelText', type: 'textarea', max: 1000, label: ['Árlista panel szövege', 'Price list panel text'] },
      { path: 'shop.pointsPerOrder', type: 'number', min: 0, max: 100000, label: ['Hűségpont minden kész rendelés után', 'Loyalty points per finished order'] },
      { path: 'shop.rewards', type: 'pointrewards', label: ['Mire váltható a pont (legfeljebb 5)', 'What points can be redeemed for (max 5)'] },
    ],
  },
  {
    id: 'notify',
    label: ['🔔 Értesítések és telefon', '🔔 Notifications and phone'],
    live: true,
    fields: [
      { path: 'notify.enabled', type: 'bool', label: ['Push értesítés a telefonra (ntfy app)', 'Push notifications to your phone (ntfy app)'] },
      { path: 'notify.topic', type: 'text', max: 64, label: ['ntfy téma (egyedi név, pl. penthouse-x7k2q9)', 'ntfy topic (unique name, e.g. penthouse-x7k2q9)'] },
      { path: 'notify.tickets', type: 'bool', label: ['Új ticket', 'New ticket'] },
      { path: 'notify.partners', type: 'bool', label: ['Új partnerkérelem', 'New partner request'] },
      { path: 'notify.applications', type: 'bool', label: ['Új jelentkezés (admin / moderátor lap)', 'New application (admin / moderator form)'] },
      { path: 'notify.shop', type: 'bool', label: ['Shop: új rendelés, vouch', 'Shop: new order, vouch'] },
      { path: 'notify.automod', type: 'bool', label: ['Gyanús új fiók', 'Suspicious new account'] },
      { path: 'notify.bot', type: 'bool', label: ['A bot elindult, leállt vagy elvesztette a kapcsolatot', 'The bot started, stopped or lost connection'] },
      { path: 'notify.battery', type: 'bool', label: ['Lemerülőben a telefon', 'Phone battery low'] },
      { path: 'battery.warnAt', type: 'number', min: 1, max: 90, label: ['Akkumulátor figyelmeztetés ennyi % alatt', 'Battery warning below this %'] },
    ],
  },
  {
    id: 'security',
    label: ['🛡️ Védelem', '🛡️ Protection'],
    fields: [
      { path: 'security.enabled', type: 'bool', label: ['Védelem bekapcsolva', 'Protection on'] },
      { path: 'security.nuke.enabled', type: 'bool', label: ['Anti-nuke bekapcsolva', 'Anti-nuke on'] },
      { path: 'security.nuke.mode', type: 'select', options: [['strict', 'Szigorú / Strict'], ['limits', 'Határértékek / Limits']], label: ['Anti-nuke mód', 'Anti-nuke mode'] },
      { path: 'security.nuke.trustedRoles', type: 'roles', label: ['Megbízható rangok (és ami fölöttük van)', 'Trusted roles (and everything above)'] },
      { path: 'security.nuke.punishment', type: 'select', options: [['strip', 'Rangok elvétele / Remove roles'], ['kick', 'Kirúgás / Kick'], ['ban', 'Kitiltás / Ban']], label: ['Büntetés', 'Punishment'] },
      { path: 'security.nuke.blockBots', type: 'bool', label: ['Idegen botok kirúgása', 'Kick unapproved bots'] },
      { path: 'security.whitelist', type: 'list', maxItems: 50, label: ['Megbízható tagok, botok vagy rangok azonosítói', 'Trusted member, bot or role IDs'] },
      { path: 'security.raid.enabled', type: 'bool', label: ['Raidvédelem bekapcsolva', 'Raid protection on'] },
      { path: 'security.raid.joinThreshold', type: 'number', min: 2, max: 100, label: ['Raid: ennyi belépés…', 'Raid: this many joins…'] },
      { path: 'security.raid.joinWindowSeconds', type: 'number', min: 1, max: 300, label: ['…ennyi másodpercen belül', '…within this many seconds'] },
      { path: 'security.raid.action', type: 'select', options: [['timeout', 'Némítás / Timeout'], ['none', 'Csak riasztás / Alert only']], label: ['Raid módban az új belépők', 'New joiners in raid mode'] },
      { path: 'security.raid.durationMinutes', type: 'number', min: 1, max: 1440, label: ['Raid mód hossza (perc)', 'Raid mode length (minutes)'] },
      { path: 'security.raid.autoLockdown', type: 'bool', label: ['Raidnél automatikus zárolás', 'Automatic lockdown on raid'] },
      { path: 'security.spam.enabled', type: 'bool', label: ['Spamvédelem bekapcsolva', 'Spam protection on'] },
      { path: 'security.spam.messages', type: 'number', min: 2, max: 50, label: ['Spam: ennyi üzenet…', 'Spam: this many messages…'] },
      { path: 'security.spam.windowSeconds', type: 'number', min: 1, max: 60, label: ['…ennyi másodperc alatt', '…within this many seconds'] },
      { path: 'security.spam.mentions', type: 'number', min: 2, max: 50, label: ['Említések száma egy üzenetben', 'Mentions in one message'] },
      { path: 'security.spam.timeoutMinutes', type: 'number', min: 1, max: 40320, label: ['Spam némítás hossza (perc)', 'Spam timeout length (minutes)'] },
    ],
  },
  {
    id: 'extras',
    label: ['🎮 Most játszik és számlálók', '🎮 Now playing and counters'],
    fields: [
      { path: 'nowPlaying.enabled', type: 'bool', label: ['Most játszik panel (előbb kapcsold be a PRESENCE INTENT-et!)', 'Now playing panel (turn on PRESENCE INTENT first!)'] },
      { path: 'nowPlaying.channelId', type: 'channel', kind: 'text', label: ['Most játszik csatorna', 'Now playing channel'] },
      { path: 'counters', type: 'counters', label: ['Számláló csatornák', 'Counter channels'] },
    ],
  },
];

const fields = sections.flatMap((section) => section.fields);
const byPath = new Map(fields.map((field) => [field.path, field]));

const SNOWFLAKE = /^\d{15,22}$/;
const clean = (value, max = 2000) => String(value ?? '').slice(0, max);

// Egy beküldött érték ellenőrzése. Hibánál null-t ad vissza, egyébként a tisztított értéket.
function validate(field, value) {
  switch (field.type) {
    case 'text':
    case 'textarea':
      return typeof value === 'string' ? clean(value, field.max) : null;
    case 'number': {
      const number = Number(value);
      if (!Number.isFinite(number)) return null;
      return Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, Math.round(number)));
    }
    case 'bool':
      return typeof value === 'boolean' ? value : null;
    case 'select':
      return field.options.some(([option]) => option === value) ? value : null;
    case 'channel':
    case 'role':
      return value === '' || SNOWFLAKE.test(String(value)) ? String(value) : null;
    case 'roles':
      // Azonosító, vagy (a régi beállításokból megmaradt) rangnév.
      return Array.isArray(value) && value.every((item) => typeof item === 'string' && item.trim() && item.length <= 100)
        ? value.map((item) => item.trim()).slice(0, 25) : null;
    case 'list':
      return Array.isArray(value) ? value.map((item) => clean(item, 100).trim()).filter(Boolean).slice(0, field.maxItems ?? 300) : null;
    case 'channels':
      return Array.isArray(value) && value.every((item) => SNOWFLAKE.test(String(item))) ? value.map(String).slice(0, 50) : null;
    case 'rewards':
      if (!Array.isArray(value)) return null;
      return value.filter((item) => SNOWFLAKE.test(String(item?.roleId)) && Number(item?.count) > 0)
        .map((item) => ({ count: Math.min(100000, Math.round(Number(item.count))), roleId: String(item.roleId) })).slice(0, 20);
    case 'datetime':
      return value === '' || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) ? value : null;
    case 'deliverymethods':
      if (!Array.isArray(value)) return null;
      return value.filter((item) => typeof item?.label === 'string' && item.label.trim())
        .map((item) => ({
          emoji: clean(item.emoji, 40).trim(),
          label: clean(item.label, 60).trim(),
          price: Math.max(0, Math.min(10000000, Math.round(Number(item.price) || 0))),
          details: clean(item.details, 60).trim(),
          needsAddress: item.needsAddress !== false,
          addressLabel: clean(item.addressLabel, 45).trim(),
          addressHint: clean(item.addressHint, 100).trim(),
        })).slice(0, 10);
    case 'paymethods':
      if (!Array.isArray(value)) return null;
      return value.filter((item) => typeof item?.label === 'string' && item.label.trim())
        .map((item) => ({
          emoji: clean(item.emoji, 40).trim(),
          label: clean(item.label, 60).trim(),
          details: clean(item.details, 500).trim(),
          url: /^https?:\/\/\S+$/.test(String(item.url ?? '').trim()) ? clean(item.url, 300).trim() : '',
        })).slice(0, 8);
    case 'pointrewards':
      if (!Array.isArray(value)) return null;
      return value.filter((item) => Number(item?.cost) > 0 && typeof item?.label === 'string' && item.label.trim())
        .map((item) => ({ cost: Math.min(1000000, Math.round(Number(item.cost))), label: clean(item.label, 60).trim() })).slice(0, 5);
    case 'counters':
      if (!Array.isArray(value)) return null;
      return value.filter((item) => SNOWFLAKE.test(String(item?.channelId)) && typeof item?.template === 'string' && item.template.trim())
        .map((item) => ({ channelId: String(item.channelId), template: clean(item.template, 100) })).slice(0, 10);
    default:
      return null;
  }
}

module.exports = {
  byPath, fields, sections, validate,
};
