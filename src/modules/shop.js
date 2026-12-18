// Shop: rendeléskövető (státusz + privát értesítés), vouch (csillagos értékelés), készletjelző (Limited-Drop),
// kívánságlista szavazással és hűségpontok. A vezérlőpult Shop oldaláról is kezelhető.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags, ModalBuilder, PermissionFlagsBits,
  SlashCommandBuilder, StringSelectMenuBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const crypto = require('node:crypto');
const settings = require('../../settings');
const config = require('../config');
const { readJson, writeJson } = require('../store');
const { sendLog } = require('../utils');
const { named, translator } = require('../i18n');
const { notify } = require('../notify');

const tr = translator({
  hu: {
    staffOnly: 'Ezt csak a csapat használhatja.',
    noProduct: 'Nincs ilyen termék. Előbb vedd fel a vezérlőpulton (Shop → Termékek).',
    soldOut: '❌ Ebből már nincs elég: **{name}** (maradt: {left}).',
    created: '✅ Rendelés létrehozva: **#{id}** – {name} ×{qty} <@{user}> részére.',
    noOrders: 'Még nincs rendelésed.',
    myOrders: '🧾 A rendeléseid',
    notFound: 'Nincs ilyen rendelés.',
    already: 'Ez a rendelés már ebben az állapotban van.',
    vouchThanks: '💜 Köszönjük az értékelést!',
    vouchDone: 'Ezt a rendelést már értékelted.',
    vouchNone: 'Nincs értékelhető (kész, még nem értékelt) rendelésed.',
    vouchPick: 'Hány csillagot adsz a(z) **#{id}** rendelésre ({name})?',
    wishAdded: '✅ Felírtam a kívánságlistára: **{text}** ({votes} szavazat)',
    wishVoted: '👍 Rád is számoltam: **{text}** ({votes} szavazat)',
    wishUnvoted: '↩️ Visszavontad a szavazatod: **{text}**',
    wishEmpty: 'Még üres a kívánságlista. Írd fel az elsőt: /kivansag uj',
    wishTooShort: 'Írj legalább 2 betűt.',
    points: '⭐ **{n} pontod** van.',
    pointsHow: 'Minden kész rendelés után {per} pont jár.',
    pointsNeed: 'Ehhez {need} pont kell, neked {have} van.',
    redeemed: '🎟️ Beváltva: **{label}** – a kódod: **{code}**\nRendeléskor mutasd meg a csapatnak.',
    pointsSet: '⭐ {user} pontjai: {n}',
    panelPosted: 'A panel kikerült.',
    noChannel: 'Előbb állítsd be a csatornát a vezérlőpulton (Shop → Beállítások).',
  },
  en: {
    staffOnly: 'Only the team can use this.',
    noProduct: 'No such product. Add it on the dashboard first (Shop → Products).',
    soldOut: '❌ Not enough left: **{name}** (left: {left}).',
    created: '✅ Order created: **#{id}** – {name} ×{qty} for <@{user}>.',
    noOrders: 'You have no orders yet.',
    myOrders: '🧾 Your orders',
    notFound: 'No such order.',
    already: 'This order already has this status.',
    vouchThanks: '💜 Thanks for the review!',
    vouchDone: 'You already reviewed this order.',
    vouchNone: 'You have no finished order waiting for a review.',
    vouchPick: 'How many stars for order **#{id}** ({name})?',
    wishAdded: '✅ Added to the wishlist: **{text}** ({votes} votes)',
    wishVoted: '👍 Your vote counts too: **{text}** ({votes} votes)',
    wishUnvoted: '↩️ Vote removed: **{text}**',
    wishEmpty: 'The wishlist is empty. Add the first one: /wish add',
    wishTooShort: 'Write at least 2 letters.',
    points: '⭐ You have **{n} points**.',
    pointsHow: 'Every finished order gives {per} points.',
    pointsNeed: 'This needs {need} points, you have {have}.',
    redeemed: '🎟️ Redeemed: **{label}** – your code: **{code}**\nShow it to the team when you order.',
    pointsSet: "⭐ {user}'s points: {n}",
    panelPosted: 'The panel was posted.',
    noChannel: 'Set the channel on the dashboard first (Shop → Settings).',
  },
});

// Státuszok: fizetésre vár → folyamatban → kész (vagy törölve)
const STATUS = {
  waiting: { hu: 'Fizetésre vár', en: 'Waiting for payment', emoji: '💳', color: 0xf5b947 },
  progress: { hu: 'Folyamatban', en: 'In progress', emoji: '⚙️', color: 0x22d3ee },
  done: { hu: 'Kész', en: 'Done', emoji: '✅', color: 0x52c98e },
  cancelled: { hu: 'Törölve', en: 'Cancelled', emoji: '✖️', color: 0xf06a78 },
};
const STARS = (n) => '⭐'.repeat(n) + '☆'.repeat(5 - n);

const FILE = 'shop';
const load = () => {
  const data = readJson(FILE, {});
  return {
    products: data.products ?? [],
    orders: data.orders ?? { counter: 0, list: [] },
    wishes: data.wishes ?? [],
    points: data.points ?? {},
    redeems: data.redeems ?? [],
    vouches: data.vouches ?? [],
    panels: data.panels ?? {},
  };
};
const save = (data) => writeJson(FILE, data);

const cfg = () => settings.shop ?? {};
const currency = () => cfg().currency ?? 'Ft';
const priceText = (p) => (p.price ? `${Number(p.price).toLocaleString('hu-HU')} ${p.currency || currency()}` : '');
const pointsPerOrder = () => Math.max(0, Number(cfg().pointsPerOrder ?? 10));
const rewards = () => (cfg().rewards ?? []).filter((r) => r && Number(r.cost) > 0 && r.label);

function canManage(member) {
  if (!member) return false;
  if (member.guild?.ownerId === member.id) return true;
  if (member.permissions?.has?.(PermissionFlagsBits.ManageGuild)) return true;
  const roles = [...(settings.ownerRoleIds ?? []), config.supportRoleId, ...(cfg().staffRoleIds ?? [])].filter(Boolean);
  return roles.some((id) => member.roles?.cache?.has(id));
}

const productLeft = (p) => (p.stock === null || p.stock === undefined || p.stock === '' ? null : Math.max(0, Number(p.stock)));

// ===== Panelek (árlista + készlet, kívánságlista) =====
function stockLine(p) {
  const left = productLeft(p);
  if (left === 0) return '❌ **ELFOGYOTT / SOLD OUT**';
  if (left !== null) return `${p.limited ? '🔥 LIMITED · ' : '📦 '}**${left} db maradt / left**`;
  return '🟢 Elérhető / Available';
}

function priceEmbed(data) {
  const embed = new EmbedBuilder().setColor(0xa855f7)
    .setTitle(cfg().panelTitle || '🛍️ Penthouse Shop – árlista és készlet')
    .setDescription(cfg().panelText || 'Rendeléshez nyiss ticketet! / Open a ticket to order!')
    .setTimestamp().setFooter({ text: 'Frissül magától / Updates automatically' });
  const visible = data.products.filter((p) => !p.hidden).slice(0, 25);
  for (const p of visible) {
    embed.addFields({ name: `${p.emoji ? `${p.emoji} ` : ''}${p.name}${p.limited ? ' · LIMITED' : ''}`, value: [priceText(p) && `💰 ${priceText(p)}`, stockLine(p), p.description].filter(Boolean).join('\n').slice(0, 1024), inline: visible.length > 3 });
  }
  if (!visible.length) embed.addFields({ name: '…', value: 'Hamarosan / Coming soon' });
  return embed;
}

function topWishes(data, limit = 10) {
  return [...data.wishes].sort((a, b) => b.voters.length - a.voters.length || a.at - b.at).slice(0, limit);
}

function wishPanel(data) {
  const top = topWishes(data, 10);
  const medals = ['🥇', '🥈', '🥉'];
  const embed = new EmbedBuilder().setColor(0x22d3ee).setTitle('💭 Kívánságlista / Wishlist')
    .setDescription([
      'Mit szeretnél a shopban? Szavazz, vagy írd fel: **/kivansag uj**',
      'What do you want in the shop? Vote, or add one: **/wish add**',
      '',
      ...(top.length ? top.map((w, i) => `${medals[i] ?? `**${i + 1}.**`} ${w.text} — **${w.voters.length}** 👍`) : ['_Még üres / Empty_']),
    ].join('\n')).setTimestamp();
  const rows = [];
  const options = topWishes(data, 25).map((w) => ({ label: w.text.slice(0, 100), value: w.id, description: `${w.voters.length} 👍` }));
  if (options.length) {
    rows.push(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('shop:wishvote')
      .setPlaceholder('👍 Szavazok erre / I vote for this').addOptions(options)));
  }
  rows.push(new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('shop:wishnew').setLabel('Új kívánság / New wish').setEmoji('💭').setStyle(ButtonStyle.Primary)));
  return { embeds: [embed], components: rows };
}

async function guildOf(client) {
  return client.guilds.fetch(config.guildId).catch(() => null);
}

async function refreshPanel(client, kind) {
  const data = load();
  const panel = data.panels[kind];
  if (!panel?.channelId || !panel.messageId) return;
  const guild = await guildOf(client);
  const channel = await guild?.channels.fetch(panel.channelId).catch(() => null);
  const message = await channel?.messages?.fetch(panel.messageId).catch(() => null);
  if (!message) return;
  const payload = kind === 'price' ? { embeds: [priceEmbed(data)] } : wishPanel(data);
  await message.edit(payload).catch((error) => console.error('Shop panel frissítés:', error.message));
}

async function postPanel(client, kind, channelId) {
  const guild = await guildOf(client);
  const channel = await guild?.channels.fetch(channelId).catch(() => null);
  if (!channel?.isTextBased?.()) throw new Error('channel');
  const data = load();
  const payload = kind === 'price' ? { embeds: [priceEmbed(data)] } : wishPanel(data);
  const message = await channel.send({ ...payload, allowedMentions: { parse: [] } });
  // A régi panelt törli, hogy ne legyen kettő.
  const old = data.panels[kind];
  if (old?.messageId) {
    const oldChannel = await guild.channels.fetch(old.channelId).catch(() => null);
    await oldChannel?.messages?.delete(old.messageId).catch(() => {});
  }
  data.panels[kind] = { channelId: channel.id, messageId: message.id };
  save(data);
  return message;
}

// ===== Rendelések =====
function orderButtons(order) {
  const done = order.status === 'done' || order.status === 'cancelled';
  return [new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`shop:st:${order.id}:waiting`).setLabel('Fizetésre vár').setEmoji('💳').setStyle(ButtonStyle.Secondary).setDisabled(done || order.status === 'waiting'),
    new ButtonBuilder().setCustomId(`shop:st:${order.id}:progress`).setLabel('Folyamatban').setEmoji('⚙️').setStyle(ButtonStyle.Primary).setDisabled(done || order.status === 'progress'),
    new ButtonBuilder().setCustomId(`shop:st:${order.id}:done`).setLabel('Kész').setEmoji('✅').setStyle(ButtonStyle.Success).setDisabled(done),
    new ButtonBuilder().setCustomId(`shop:st:${order.id}:cancelled`).setLabel('Törlés').setEmoji('✖️').setStyle(ButtonStyle.Danger).setDisabled(done),
  )];
}

function progressBar(status) {
  const steps = ['waiting', 'progress', 'done'];
  if (status === 'cancelled') return '✖️ ~~Fizetésre vár → Folyamatban → Kész~~';
  const at = steps.indexOf(status);
  return steps.map((s, i) => (i <= at ? `**${STATUS[s].emoji} ${STATUS[s].hu}**` : `◻️ ${STATUS[s].hu}`)).join('  →  ');
}

function orderEmbed(order) {
  const st = STATUS[order.status];
  return new EmbedBuilder().setColor(st.color)
    .setTitle(`🧾 Rendelés #${order.id} · ${st.emoji} ${st.hu} / ${st.en}`)
    .setDescription(progressBar(order.status))
    .addFields(
      { name: '👤 Vevő / Buyer', value: `<@${order.userId}>`, inline: true },
      { name: '🛍️ Termék / Product', value: `${order.emoji ? `${order.emoji} ` : ''}${order.name} ×${order.qty}`, inline: true },
      ...(order.total ? [{ name: '💰 Ár / Price', value: `${Number(order.total).toLocaleString('hu-HU')} ${order.currency}`, inline: true }] : []),
      ...(order.note ? [{ name: '📝 Megjegyzés / Note', value: order.note.slice(0, 1024) }] : []),
      ...(order.vouch ? [{ name: '⭐ Értékelés / Review', value: `${STARS(order.vouch.stars)}${order.vouch.text ? `\n> ${order.vouch.text.slice(0, 900)}` : ''}` }] : []),
    )
    .setFooter({ text: `Frissítve / Updated` }).setTimestamp(order.updatedAt);
}

function dmText(order) {
  const st = STATUS[order.status];
  const item = `${order.emoji ? `${order.emoji} ` : ''}${order.name} ×${order.qty}`;
  const lines = {
    waiting: ['🧾 Felvettük a rendelésed! Fizetés után elkezdjük.', '🧾 We got your order! We start after payment.'],
    progress: ['⚙️ A rendelésed folyamatban van, hamarosan kész!', '⚙️ Your order is in progress, almost there!'],
    done: ['✅ Kész a rendelésed! Köszönjük a vásárlást! 💜', '✅ Your order is done! Thanks for buying! 💜'],
    cancelled: ['✖️ A rendelésed törölve lett. Kérdés esetén nyiss ticketet.', '✖️ Your order was cancelled. Open a ticket if you have questions.'],
  }[order.status];
  return `**#${order.id} · ${item}**\n${progressBar(order.status)}\n\n🇭🇺 ${lines[0]}\n🇬🇧 ${lines[1]}`;
}

function vouchButtons(orderId) {
  return [new ActionRowBuilder().addComponents([1, 2, 3, 4, 5].map((n) => new ButtonBuilder()
    .setCustomId(`shop:vouch:${orderId}:${n}`).setLabel(String(n)).setEmoji('⭐').setStyle(n >= 4 ? ButtonStyle.Success : ButtonStyle.Secondary)))];
}

async function dmBuyer(client, order) {
  const user = await client.users.fetch(order.userId).catch(() => null);
  if (!user) return false;
  const st = STATUS[order.status];
  const embed = new EmbedBuilder().setColor(st.color).setDescription(dmText(order)).setTimestamp();
  const payload = { embeds: [embed] };
  if (order.status === 'done' && !order.vouch) {
    payload.content = '⭐ **Értékeld a vásárlást! / Rate your purchase!**';
    payload.components = vouchButtons(order.id);
  }
  return user.send(payload).then(() => true).catch(() => false);
}

async function updateCard(client, order) {
  if (!order.channelId || !order.messageId) return;
  const guild = await guildOf(client);
  const channel = await guild?.channels.fetch(order.channelId).catch(() => null);
  const message = await channel?.messages?.fetch(order.messageId).catch(() => null);
  await message?.edit({ embeds: [orderEmbed(order)], components: orderButtons(order) }).catch(() => {});
}

async function createOrder(client, { userId, productId, qty = 1, note = '', by }) {
  const data = load();
  const product = data.products.find((p) => p.id === productId);
  if (!product) throw Object.assign(new Error('product'), { code: 'noProduct' });
  qty = Math.max(1, Math.min(999, Math.round(Number(qty) || 1)));
  const left = productLeft(product);
  if (left !== null && left < qty) throw Object.assign(new Error('stock'), { code: 'soldOut', left, name: product.name });
  if (left !== null) product.stock = left - qty;
  data.orders.counter += 1;
  const now = Date.now();
  const order = {
    id: data.orders.counter, userId: String(userId), productId, name: product.name, emoji: product.emoji ?? '', qty,
    total: product.price ? Number(product.price) * qty : 0, currency: product.currency || currency(), note: String(note ?? '').slice(0, 500),
    status: 'waiting', createdAt: now, updatedAt: now, by: by ?? null, history: [{ status: 'waiting', time: now, by: by ?? null }],
  };
  data.orders.list.push(order);
  if (data.orders.list.length > 3000) data.orders.list = data.orders.list.slice(-3000);
  save(data);

  const guild = await guildOf(client);
  const channel = cfg().ordersChannelId ? await guild?.channels.fetch(cfg().ordersChannelId).catch(() => null) : null;
  if (channel?.isTextBased?.()) {
    const message = await channel.send({ embeds: [orderEmbed(order)], components: orderButtons(order), allowedMentions: { parse: [] } }).catch(() => null);
    if (message) {
      const fresh = load();
      const saved = fresh.orders.list.find((o) => o.id === order.id);
      Object.assign(saved, { channelId: channel.id, messageId: message.id });
      Object.assign(order, { channelId: channel.id, messageId: message.id });
      save(fresh);
    }
  }
  order.dmOk = await dmBuyer(client, order);
  if (productLeft(product) === 0) {
    notify('shop', '❌ Elfogyott', `${product.name} elfogyott.`, { tags: ['package'] });
    if (guild) sendLog(guild, { title: '❌ Elfogyott / Sold out', description: `${product.emoji ?? ''} **${product.name}**` });
  }
  await refreshPanel(client, 'price');
  return order;
}

async function setStatus(client, id, status, by) {
  if (!STATUS[status]) throw new Error('status');
  const data = load();
  const order = data.orders.list.find((o) => o.id === Number(id));
  if (!order) throw Object.assign(new Error('order'), { code: 'notFound' });
  if (order.status === status) throw Object.assign(new Error('same'), { code: 'already' });
  const was = order.status;
  order.status = status;
  order.updatedAt = Date.now();
  order.history.push({ status, time: order.updatedAt, by: by ?? null });
  let restocked = false;
  // Törléskor visszakerül a készletbe; kész rendelésért pont jár.
  if (status === 'cancelled' && was !== 'done') {
    const product = data.products.find((p) => p.id === order.productId);
    if (product && productLeft(product) !== null) { product.stock = productLeft(product) + order.qty; restocked = true; }
  }
  if (status === 'done' && !order.pointsGiven && pointsPerOrder()) {
    data.points[order.userId] = (data.points[order.userId] ?? 0) + pointsPerOrder();
    order.pointsGiven = pointsPerOrder();
  }
  save(data);
  await updateCard(client, order);
  order.dmOk = await dmBuyer(client, order);
  if (restocked) await refreshPanel(client, 'price');
  return order;
}

// ===== Vouch =====
async function postVouch(client, order, stars, text, user) {
  const guild = await guildOf(client);
  const channel = cfg().vouchChannelId ? await guild?.channels.fetch(cfg().vouchChannelId).catch(() => null) : null;
  const embed = new EmbedBuilder().setColor(stars >= 4 ? 0x52c98e : stars === 3 ? 0xf5b947 : 0xf06a78)
    .setAuthor({ name: user?.username ?? 'Vevő', iconURL: user?.displayAvatarURL?.({ size: 64 }) })
    .setTitle(`${STARS(stars)}  ·  ${stars}/5`)
    .setDescription(`${text ? `> ${text.slice(0, 1500).replace(/\n/g, '\n> ')}\n\n` : ''}🛍️ **${order.emoji ? `${order.emoji} ` : ''}${order.name} ×${order.qty}** · #${order.id}\n✅ Ellenőrzött vásárlás / Verified purchase`)
    .setTimestamp();
  if (channel?.isTextBased?.()) await channel.send({ embeds: [embed], allowedMentions: { parse: [] } }).catch(() => {});
  notify('shop', `⭐ Új vouch: ${stars}/5`, `${user?.username ?? ''} • ${order.name}${text ? `\n${text.slice(0, 200)}` : ''}`, { tags: ['star'] });
}

async function vouchStars(interaction, [orderId, stars]) {
  const order = load().orders.list.find((o) => o.id === Number(orderId));
  const t = tr.user(interaction);
  if (!order || order.userId !== interaction.user.id) return void (await interaction.reply({ content: t('notFound'), flags: MessageFlags.Ephemeral }));
  if (order.vouch) return void (await interaction.reply({ content: t('vouchDone'), flags: MessageFlags.Ephemeral }));
  const modal = new ModalBuilder().setCustomId(`shop:vmodal:${order.id}:${Number(stars)}`).setTitle(`${STARS(Number(stars))} · #${order.id}`)
    .addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('text')
      .setLabel('Pár szó a vásárlásról / A few words').setStyle(TextInputStyle.Paragraph).setRequired(false).setMaxLength(800)
      .setPlaceholder('Gyors volt, megbízható, ajánlom! / Fast and trusted!')));
  await interaction.showModal(modal);
}

async function vouchSubmit(interaction, [orderId, starsText]) {
  const t = tr.user(interaction);
  const stars = Math.min(5, Math.max(1, Number(starsText) || 5));
  const data = load();
  const order = data.orders.list.find((o) => o.id === Number(orderId));
  if (!order || order.userId !== interaction.user.id) return void (await interaction.reply({ content: t('notFound'), flags: MessageFlags.Ephemeral }));
  if (order.vouch) return void (await interaction.reply({ content: t('vouchDone'), flags: MessageFlags.Ephemeral }));
  const text = interaction.fields.getTextInputValue('text')?.trim() ?? '';
  order.vouch = { stars, text, time: Date.now() };
  data.vouches.push({ orderId: order.id, userId: order.userId, stars, text, time: Date.now(), name: order.name });
  if (data.vouches.length > 2000) data.vouches = data.vouches.slice(-2000);
  save(data);
  await postVouch(interaction.client, order, stars, text, interaction.user);
  await updateCard(interaction.client, order);
  // Privátban a csillagos üzenet gombjai eltűnnek.
  if (interaction.message?.components?.length && !interaction.inGuild()) {
    await interaction.update({ content: `${STARS(stars)} ${t('vouchThanks')}`, components: [] }).catch(() => interaction.reply({ content: t('vouchThanks') }));
    return;
  }
  await interaction.reply({ content: `${STARS(stars)} ${t('vouchThanks')}`, flags: MessageFlags.Ephemeral });
}

async function review(interaction) {
  const t = tr.user(interaction);
  const order = [...load().orders.list].reverse().find((o) => o.userId === interaction.user.id && o.status === 'done' && !o.vouch);
  if (!order) return void (await interaction.reply({ content: t('vouchNone'), flags: MessageFlags.Ephemeral }));
  await interaction.reply({ content: t('vouchPick', { id: order.id, name: order.name }), components: vouchButtons(order.id), flags: MessageFlags.Ephemeral });
}

// ===== Kívánságlista =====
const wishKey = (text) => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');

function addWish(userId, text) {
  const clean = String(text ?? '').trim().replace(/\s+/g, ' ').slice(0, 90);
  if (wishKey(clean).length < 2) return null;
  const data = load();
  let wish = data.wishes.find((w) => w.key === wishKey(clean));
  let added = false;
  if (!wish) {
    wish = { id: crypto.randomBytes(4).toString('hex'), text: clean, key: wishKey(clean), voters: [], at: Date.now(), by: userId };
    data.wishes.push(wish);
    added = true;
  }
  if (!wish.voters.includes(userId)) wish.voters.push(userId);
  save(data);
  return { wish, added };
}

function toggleVote(userId, id) {
  const data = load();
  const wish = data.wishes.find((w) => w.id === id);
  if (!wish) return null;
  const had = wish.voters.includes(userId);
  wish.voters = had ? wish.voters.filter((v) => v !== userId) : [...wish.voters, userId];
  save(data);
  return { wish, voted: !had };
}

async function wishCommand(interaction) {
  const t = tr.user(interaction);
  const sub = interaction.options.getSubcommand();
  if (sub === 'add') {
    const result = addWish(interaction.user.id, interaction.options.getString('text', true));
    if (!result) return void (await interaction.reply({ content: t('wishTooShort'), flags: MessageFlags.Ephemeral }));
    await interaction.reply({ content: t(result.added ? 'wishAdded' : 'wishVoted', { text: result.wish.text, votes: result.wish.voters.length }), flags: MessageFlags.Ephemeral });
    await refreshPanel(interaction.client, 'wish');
    return;
  }
  const data = load();
  if (!data.wishes.length) return void (await interaction.reply({ content: t('wishEmpty'), flags: MessageFlags.Ephemeral }));
  await interaction.reply({ ...wishPanel(data), flags: MessageFlags.Ephemeral });
}

async function wishNew(interaction) {
  const modal = new ModalBuilder().setCustomId('shop:wishmodal').setTitle('💭 Kívánság / Wish')
    .addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('text')
      .setLabel('Mit szeretnél a shopban? / What do you want?').setStyle(TextInputStyle.Short).setRequired(true).setMinLength(2).setMaxLength(90)));
  await interaction.showModal(modal);
}

async function wishModal(interaction) {
  const t = tr.user(interaction);
  const result = addWish(interaction.user.id, interaction.fields.getTextInputValue('text'));
  if (!result) return void (await interaction.reply({ content: t('wishTooShort'), flags: MessageFlags.Ephemeral }));
  await interaction.reply({ content: t(result.added ? 'wishAdded' : 'wishVoted', { text: result.wish.text, votes: result.wish.voters.length }), flags: MessageFlags.Ephemeral });
  await refreshPanel(interaction.client, 'wish');
}

async function wishVote(interaction) {
  const t = tr.user(interaction);
  const result = toggleVote(interaction.user.id, interaction.values[0]);
  if (!result) return void (await interaction.reply({ content: t('notFound'), flags: MessageFlags.Ephemeral }));
  await interaction.reply({ content: t(result.voted ? 'wishVoted' : 'wishUnvoted', { text: result.wish.text, votes: result.wish.voters.length }), flags: MessageFlags.Ephemeral });
  await refreshPanel(interaction.client, 'wish');
}

// ===== Hűségpontok =====
function pointsReply(t, have) {
  const list = rewards();
  const lines = [t('points', { n: have }), `-# ${t('pointsHow', { per: pointsPerOrder() })}`];
  if (list.length) lines.push('', ...list.map((r) => `${have >= r.cost ? '🟢' : '⚪'} **${r.cost} ⭐** → ${r.label}`));
  const components = list.length ? [new ActionRowBuilder().addComponents(list.slice(0, 5).map((r, i) => new ButtonBuilder()
    .setCustomId(`shop:redeem:${i}`).setLabel(`${r.cost} ⭐ · ${r.label}`.slice(0, 80)).setStyle(have >= r.cost ? ButtonStyle.Success : ButtonStyle.Secondary).setDisabled(have < r.cost)))] : [];
  return { content: lines.join('\n'), components };
}

async function pointsCommand(interaction) {
  const t = tr.user(interaction);
  const sub = interaction.options.getSubcommand(false) ?? 'show';
  if (sub === 'set') {
    if (!canManage(interaction.member)) return void (await interaction.reply({ content: t('staffOnly'), flags: MessageFlags.Ephemeral }));
    const user = interaction.options.getUser('member', true);
    const n = adjustPoints(user.id, { set: interaction.options.getInteger('points', true) });
    return void (await interaction.reply({ content: t('pointsSet', { user: `<@${user.id}>`, n }), flags: MessageFlags.Ephemeral, allowedMentions: { parse: [] } }));
  }
  const have = load().points[interaction.user.id] ?? 0;
  await interaction.reply({ ...pointsReply(t, have), flags: MessageFlags.Ephemeral });
}

function adjustPoints(userId, { add, set }) {
  const data = load();
  const now = data.points[userId] ?? 0;
  data.points[userId] = Math.max(0, Math.round(set !== undefined ? Number(set) : now + Number(add || 0)));
  save(data);
  return data.points[userId];
}

async function redeem(interaction, [index]) {
  const t = tr.user(interaction);
  const reward = rewards()[Number(index)];
  const data = load();
  const have = data.points[interaction.user.id] ?? 0;
  if (!reward) return void (await interaction.reply({ content: t('notFound'), flags: MessageFlags.Ephemeral }));
  if (have < reward.cost) return void (await interaction.reply({ content: t('pointsNeed', { need: reward.cost, have }), flags: MessageFlags.Ephemeral }));
  const code = `PH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  data.points[interaction.user.id] = have - reward.cost;
  data.redeems.push({ code, userId: interaction.user.id, label: reward.label, cost: reward.cost, time: Date.now(), used: false });
  save(data);
  await interaction.update({ ...pointsReply(t, have - reward.cost) }).catch(() => {});
  await interaction.followUp({ content: t('redeemed', { label: reward.label, code }), flags: MessageFlags.Ephemeral });
  await interaction.user.send(t('redeemed', { label: reward.label, code })).catch(() => {});
  const guild = interaction.guild ?? await guildOf(interaction.client);
  const channel = cfg().ordersChannelId ? await guild?.channels.fetch(cfg().ordersChannelId).catch(() => null) : null;
  const text = `🎟️ <@${interaction.user.id}> beváltott: **${reward.label}** (${reward.cost} ⭐) · kód: **${code}**`;
  if (channel?.isTextBased?.()) await channel.send({ content: text, allowedMentions: { parse: [] } }).catch(() => {});
  notify('shop', '🎟️ Pont beváltás', `${interaction.user.username}: ${reward.label} (${code})`, { tags: ['ticket'] });
}

// ===== Parancsok =====
async function orderCommand(interaction) {
  const t = tr.user(interaction);
  const sub = interaction.options.getSubcommand();
  if (sub === 'mine') {
    const mine = load().orders.list.filter((o) => o.userId === interaction.user.id).slice(-10).reverse();
    if (!mine.length) return void (await interaction.reply({ content: t('noOrders'), flags: MessageFlags.Ephemeral }));
    const embed = new EmbedBuilder().setColor(0xa855f7).setTitle(t('myOrders'))
      .setDescription(mine.map((o) => `**#${o.id}** · ${o.emoji ? `${o.emoji} ` : ''}${o.name} ×${o.qty} · ${STATUS[o.status].emoji} ${STATUS[o.status][interaction.locale?.startsWith('hu') ? 'hu' : 'en']} · <t:${Math.floor(o.createdAt / 1000)}:R>${o.vouch ? ` · ${'⭐'.repeat(o.vouch.stars)}` : ''}`).join('\n'));
    return void (await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral }));
  }
  if (!canManage(interaction.member)) return void (await interaction.reply({ content: t('staffOnly'), flags: MessageFlags.Ephemeral }));
  if (sub === 'new') {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const user = interaction.options.getUser('member', true);
    try {
      const order = await createOrder(interaction.client, {
        userId: user.id, productId: interaction.options.getString('product', true), qty: interaction.options.getInteger('amount') ?? 1,
        note: interaction.options.getString('note') ?? '', by: interaction.user.id,
      });
      await interaction.editReply(t('created', { id: order.id, name: order.name, qty: order.qty, user: user.id }));
    } catch (error) {
      if (error.code) return void (await interaction.editReply(t(error.code, { left: error.left, name: error.name })));
      throw error;
    }
  }
}

async function productAutocomplete(interaction) {
  const q = interaction.options.getFocused().toLowerCase();
  const list = load().products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 25)
    .map((p) => ({ name: `${p.emoji ?? ''} ${p.name}${productLeft(p) !== null ? ` (${productLeft(p)} db)` : ''}`.trim().slice(0, 100), value: p.id }));
  await interaction.respond(list);
}

async function statusButton(interaction, [id, status]) {
  const t = tr.user(interaction);
  if (!canManage(interaction.member)) return void (await interaction.reply({ content: t('staffOnly'), flags: MessageFlags.Ephemeral }));
  try {
    await interaction.deferUpdate();
    await setStatus(interaction.client, id, status, interaction.user.id);
  } catch (error) {
    if (error.code) return void (await interaction.followUp({ content: t(error.code), flags: MessageFlags.Ephemeral }));
    throw error;
  }
}

// /shop panel: árlista vagy kívánságlista panel kirakása
async function shopCommand(interaction) {
  const t = tr.user(interaction);
  if (!canManage(interaction.member)) return void (await interaction.reply({ content: t('staffOnly'), flags: MessageFlags.Ephemeral }));
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const kind = interaction.options.getString('kind', true);
  await postPanel(interaction.client, kind, interaction.channelId);
  await interaction.editReply(t('panelPosted'));
}

// ===== Vezérlőpultnak =====
const SNOWFLAKE = /^\d{15,22}$/;
function validateProducts(list) {
  if (!Array.isArray(list)) return null;
  const used = new Set();
  const idOf = (p) => {
    let id = typeof p?.id === 'string' && /^[a-z0-9]{4,16}$/.test(p.id) && !used.has(p.id) ? p.id : crypto.randomBytes(4).toString('hex');
    while (used.has(id)) id = crypto.randomBytes(4).toString('hex');
    used.add(id);
    return id;
  };
  return list.slice(0, 50).map((p) => ({
    id: idOf(p),
    name: String(p?.name ?? '').trim().slice(0, 80),
    emoji: String(p?.emoji ?? '').trim().slice(0, 16),
    price: Math.max(0, Math.round(Number(p?.price) || 0)),
    currency: String(p?.currency ?? '').trim().slice(0, 12),
    stock: p?.stock === null || p?.stock === '' || p?.stock === undefined ? null : Math.max(0, Math.min(100000, Math.round(Number(p.stock) || 0))),
    limited: p?.limited === true,
    hidden: p?.hidden === true,
    description: String(p?.description ?? '').trim().slice(0, 200),
  })).filter((p) => p.name);
}

async function saveProducts(client, list) {
  const clean = validateProducts(list);
  if (!clean) return null;
  const data = load();
  data.products = clean;
  save(data);
  await refreshPanel(client, 'price');
  return clean;
}

async function removeWish(client, id) {
  const data = load();
  data.wishes = data.wishes.filter((w) => w.id !== id);
  save(data);
  await refreshPanel(client, 'wish');
}

function summary(nameOf) {
  const data = load();
  const week = Date.now() - 7 * 86400000;
  const counts = Object.fromEntries(Object.keys(STATUS).map((s) => [s, data.orders.list.filter((o) => o.status === s).length]));
  const vouches = data.vouches;
  const avg = vouches.length ? vouches.reduce((sum, v) => sum + v.stars, 0) / vouches.length : 0;
  return {
    products: data.products.map((p) => ({ ...p, left: productLeft(p) })),
    counts,
    weekOrders: data.orders.list.filter((o) => o.createdAt > week).length,
    weekRevenue: data.orders.list.filter((o) => o.createdAt > week && o.status === 'done').reduce((sum, o) => sum + (o.total || 0), 0),
    orders: data.orders.list.slice(-60).reverse().map((o) => ({ ...o, buyer: nameOf(o.userId) })),
    vouches: { count: vouches.length, avg: Math.round(avg * 10) / 10, recent: vouches.slice(-6).reverse().map((v) => ({ ...v, buyer: nameOf(v.userId) })) },
    wishes: topWishes(data, 25).map((w) => ({ id: w.id, text: w.text, votes: w.voters.length, at: w.at })),
    points: Object.entries(data.points).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([id, n]) => ({ id, name: nameOf(id), points: n })),
    redeems: data.redeems.slice(-10).reverse().map((r) => ({ ...r, name: nameOf(r.userId) })),
    panels: data.panels,
    currency: currency(),
  };
}

module.exports = {
  commands: [
    named(new SlashCommandBuilder(), ['order', 'Shop orders'], ['rendeles', 'Shop rendelések'])
      .addSubcommand((sub) => named(sub, ['new', 'Team: new order for a member'], ['uj', 'Csapat: új rendelés egy tagnak'])
        .addUserOption((o) => named(o, ['member', 'The buyer'], ['tag', 'A vevő']).setRequired(true))
        .addStringOption((o) => named(o, ['product', 'The product'], ['termek', 'A termék']).setRequired(true).setAutocomplete(true))
        .addIntegerOption((o) => named(o, ['amount', 'How many? (default 1)'], ['darab', 'Hány darab? (alap: 1)']).setMinValue(1).setMaxValue(999))
        .addStringOption((o) => named(o, ['note', 'Note (e.g. Roblox name)'], ['megjegyzes', 'Megjegyzés (pl. Roblox név)']).setMaxLength(500)))
      .addSubcommand((sub) => named(sub, ['mine', 'Your orders and their status'], ['enyeim', 'A rendeléseid és az állapotuk'])),
    named(new SlashCommandBuilder(), ['review', 'Rate your last finished order'], ['ertekeles', 'Értékeld a legutóbbi kész rendelésed']),
    named(new SlashCommandBuilder(), ['wish', 'Shop wishlist'], ['kivansag', 'Shop kívánságlista'])
      .addSubcommand((sub) => named(sub, ['add', 'What do you want in the shop?'], ['uj', 'Mit szeretnél a shopban?'])
        .addStringOption((o) => named(o, ['text', 'e.g. Limited neon hoodie'], ['szoveg', 'pl. Limited neon pulcsi']).setRequired(true).setMaxLength(90)))
      .addSubcommand((sub) => named(sub, ['list', 'The most wanted items'], ['lista', 'A legkeresettebbek'])),
    named(new SlashCommandBuilder(), ['points', 'Loyalty points'], ['pontok', 'Hűségpontok'])
      .addSubcommand((sub) => named(sub, ['show', 'Your points and rewards'], ['enyeim', 'A pontjaid és a jutalmak']))
      .addSubcommand((sub) => named(sub, ['set', 'Team: set a member\'s points'], ['beallit', 'Csapat: egy tag pontjainak beállítása'])
        .addUserOption((o) => named(o, ['member', 'The member'], ['tag', 'A tag']).setRequired(true))
        .addIntegerOption((o) => named(o, ['points', 'New number of points'], ['pont', 'Új pontszám']).setRequired(true).setMinValue(0).setMaxValue(1000000))),
    named(new SlashCommandBuilder(), ['shop', 'Team: post a shop panel here'], ['shop', 'Csapat: shop panel kirakása ide'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addStringOption((o) => named(o, ['kind', 'Which panel'], ['fajta', 'Melyik panel']).setRequired(true)
        .addChoices({ name: 'Price list and stock', value: 'price', name_localizations: { hu: 'Árlista és készlet' } }, { name: 'Wishlist', value: 'wish', name_localizations: { hu: 'Kívánságlista' } })),
  ],
  handlers: {
    order: orderCommand,
    'order:autocomplete': productAutocomplete,
    review,
    wish: wishCommand,
    points: pointsCommand,
    shop: shopCommand,
    'shop:st': statusButton,
    'shop:vouch': vouchStars,
    'shop:vmodal': vouchSubmit,
    'shop:wishnew': wishNew,
    'shop:wishmodal': wishModal,
    'shop:wishvote': wishVote,
    'shop:redeem': redeem,
  },
  // Ezek a gombok privát üzenetben is működnek (a vouch csillagai a DM-ben jönnek).
  dmPrefixes: ['shop:vouch', 'shop:vmodal'],
  STATUS,
  createOrder,
  setStatus,
  saveProducts,
  postPanel,
  removeWish,
  adjustPoints,
  summary,
  _internal: { load, addWish, toggleVote, wishKey, validateProducts, priceEmbed, wishPanel, orderEmbed, dmText, SNOWFLAKE },
};
