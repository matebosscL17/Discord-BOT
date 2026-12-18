// Gombos rangmenük: a vezérlőpulton összekattintod (gombok, emojik, színek), a bot kirakja.
// A tag a gombbal felveszi vagy leveszi a rangot. "Csak egy" módban a menü többi rangját leveszi.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags,
} = require('discord.js');
const crypto = require('node:crypto');
const config = require('../config');
const { readJson, writeJson } = require('../store');
const embedMessage = require('../embedMessage');
const { translator } = require('../i18n');

const tr = translator({
  hu: {
    added: '✅ Megkaptad: **{role}**', removed: '➖ Levettem: **{role}**', swapped: '🔁 Mostantól: **{role}**',
    gone: 'Ez a rang már nem létezik. Szólj a csapatnak.', cannot: 'Ezt a rangot a bot nem tudja kiosztani (a bot rangja alacsonyabb).',
  },
  en: {
    added: '✅ You got: **{role}**', removed: '➖ Removed: **{role}**', swapped: '🔁 Now: **{role}**',
    gone: 'This role no longer exists. Tell the team.', cannot: 'The bot cannot give this role (its own role is lower).',
  },
});

const FILE = 'rolemenus';
const SNOWFLAKE = /^\d{15,22}$/;
const STYLES = { primary: ButtonStyle.Primary, secondary: ButtonStyle.Secondary, success: ButtonStyle.Success, danger: ButtonStyle.Danger };
const load = () => readJson(FILE, []);
const save = (list) => writeJson(FILE, list);

function validate(menu) {
  const buttons = (Array.isArray(menu?.buttons) ? menu.buttons : []).slice(0, 25)
    .filter((b) => SNOWFLAKE.test(String(b?.roleId)))
    .map((b) => ({
      roleId: String(b.roleId),
      label: String(b.label ?? '').trim().slice(0, 80),
      emoji: String(b.emoji ?? '').trim().slice(0, 40),
      style: STYLES[b.style] !== undefined ? b.style : 'secondary',
    }));
  if (!buttons.length || !SNOWFLAKE.test(String(menu?.channelId))) return null;
  const spec = embedMessage.clean(menu);
  return {
    id: typeof menu?.id === 'string' && /^[a-z0-9]{6,16}$/.test(menu.id) ? menu.id : crypto.randomBytes(4).toString('hex'),
    channelId: String(menu.channelId),
    messageId: typeof menu?.messageId === 'string' && SNOWFLAKE.test(menu.messageId) ? menu.messageId : '',
    title: spec.title, text: spec.text, color: spec.color, image: spec.image, footer: spec.footer,
    single: menu?.single === true,
    buttons,
  };
}

// Az emoji lehet sima (🎮) vagy szerver emoji (<:nev:123>).
function emojiOf(text) {
  const custom = /^<a?:(\w+):(\d+)>$/.exec(text);
  if (custom) return { name: custom[1], id: custom[2] };
  return text ? { name: text } : null;
}

function payload(menu, guild) {
  const message = embedMessage.build({ title: menu.title, text: menu.text, color: menu.color, image: menu.image, footer: menu.footer });
  const rows = [];
  for (let i = 0; i < menu.buttons.length; i += 5) {
    rows.push(new ActionRowBuilder().addComponents(menu.buttons.slice(i, i + 5).map((b) => {
      const role = guild?.roles?.cache?.get(b.roleId);
      const button = new ButtonBuilder().setCustomId(`rmenu:${menu.id}:${b.roleId}`).setStyle(STYLES[b.style]).setLabel((b.label || role?.name || 'Rang').slice(0, 80));
      const emoji = emojiOf(b.emoji);
      if (emoji) button.setEmoji(emoji);
      return button;
    })));
  }
  return { embeds: message.embeds, components: rows, allowedMentions: { parse: [] } };
}

// Kirakás vagy frissítés: ha már kint van, a régi üzenetet szerkeszti.
async function publish(client, raw) {
  const menu = validate(raw);
  if (!menu) return { error: 'invalid' };
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  const channel = await guild?.channels.fetch(menu.channelId).catch(() => null);
  if (!channel?.isTextBased?.()) return { error: 'channel' };
  const me = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
  const tooHigh = menu.buttons.filter((b) => {
    const role = guild.roles.cache.get(b.roleId);
    return !role || role.managed || (me && role.position >= me.roles.highest.position);
  }).map((b) => guild.roles.cache.get(b.roleId)?.name ?? b.roleId);
  const list = load();
  const old = list.find((m) => m.id === menu.id);
  let message = null;
  if (old?.messageId && old.channelId === menu.channelId) {
    message = await channel.messages.fetch(old.messageId).then((m) => m.edit(payload(menu, guild))).catch(() => null);
  }
  if (!message) {
    if (old?.messageId) {
      const oldChannel = await guild.channels.fetch(old.channelId).catch(() => null);
      await oldChannel?.messages?.delete(old.messageId).catch(() => {});
    }
    message = await channel.send(payload(menu, guild));
  }
  menu.messageId = message.id;
  const next = list.filter((m) => m.id !== menu.id);
  next.push(menu);
  save(next);
  return { menu, tooHigh };
}

async function remove(client, id) {
  const list = load();
  const menu = list.find((m) => m.id === id);
  if (!menu) return false;
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  const channel = await guild?.channels.fetch(menu.channelId).catch(() => null);
  await channel?.messages?.delete(menu.messageId).catch(() => {});
  save(list.filter((m) => m.id !== id));
  return true;
}

async function click(interaction, [menuId, roleId]) {
  const t = tr.user(interaction);
  const menu = load().find((m) => m.id === menuId);
  const role = interaction.guild.roles.cache.get(roleId);
  if (!menu || !role) return void (await interaction.reply({ content: t('gone'), flags: MessageFlags.Ephemeral }));
  const { member } = interaction;
  try {
    if (member.roles.cache.has(roleId)) {
      await member.roles.remove(roleId, 'Rangmenü');
      return void (await interaction.reply({ content: t('removed', { role: role.name }), flags: MessageFlags.Ephemeral }));
    }
    if (menu.single) {
      const others = menu.buttons.map((b) => b.roleId).filter((id) => id !== roleId && member.roles.cache.has(id));
      if (others.length) await member.roles.remove(others, 'Rangmenü (csak egy)').catch(() => {});
      await member.roles.add(roleId, 'Rangmenü');
      return void (await interaction.reply({ content: t(others.length ? 'swapped' : 'added', { role: role.name }), flags: MessageFlags.Ephemeral }));
    }
    await member.roles.add(roleId, 'Rangmenü');
    await interaction.reply({ content: t('added', { role: role.name }), flags: MessageFlags.Ephemeral });
  } catch (error) {
    if (error.code === 50013) return void (await interaction.reply({ content: t('cannot'), flags: MessageFlags.Ephemeral }));
    throw error;
  }
}

module.exports = {
  handlers: { rmenu: click },
  load,
  publish,
  remove,
  validate,
};
