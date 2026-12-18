// Szép (embed) üzenet összerakása a vezérlőpult embed-szerkesztőjéből: cím, szöveg, szín, kép, kis kép,
// lábléc, szerző, mezők és link gombok. A bejelentés és az időzített üzenetek is ezt használják.
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

const SNOWFLAKE = /^\d{15,22}$/;
const NAMED = { amber: 0xf5b947, violet: 0x9d8cff, green: 0x52c98e, red: 0xf06a78, blue: 0x5865f2, neon: 0xa855f7, cyan: 0x22d3ee, pink: 0xec4899 };
const isUrl = (value) => {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};
const str = (value, max) => String(value ?? '').trim().slice(0, max);

// A beküldött adat tisztítása. Hibás URL-t és üres mezőt elhagy.
function clean(spec = {}) {
  const color = /^#?[0-9a-f]{6}$/i.test(String(spec.color ?? '')) ? `#${String(spec.color).replace('#', '').toLowerCase()}` : (NAMED[spec.color] ? spec.color : 'neon');
  return {
    title: str(spec.title, 256),
    text: str(spec.text, 4000),
    color,
    url: isUrl(spec.url) ? str(spec.url, 500) : '',
    image: isUrl(spec.image) ? str(spec.image, 500) : '',
    thumbnail: isUrl(spec.thumbnail) ? str(spec.thumbnail, 500) : '',
    footer: str(spec.footer, 200),
    author: str(spec.author, 200),
    timestamp: spec.timestamp === true,
    fields: (Array.isArray(spec.fields) ? spec.fields : []).slice(0, 10)
      .map((field) => ({ name: str(field?.name, 256), value: str(field?.value, 1024), inline: field?.inline === true }))
      .filter((field) => field.name && field.value),
    buttons: (Array.isArray(spec.buttons) ? spec.buttons : []).slice(0, 5)
      .map((button) => ({ label: str(button?.label, 80), url: str(button?.url, 500), emoji: str(button?.emoji, 16) }))
      .filter((button) => button.label && isUrl(button.url)),
    pingRoleId: SNOWFLAKE.test(String(spec.pingRoleId ?? '')) ? String(spec.pingRoleId) : '',
  };
}

const colorNumber = (color) => NAMED[color] ?? (Number.parseInt(String(color).replace('#', ''), 16) || NAMED.neon);

// Discord üzenet a megtisztított adatból.
function build(spec) {
  const s = clean(spec);
  const embed = new EmbedBuilder().setColor(colorNumber(s.color));
  if (s.title) embed.setTitle(s.title);
  if (s.text) embed.setDescription(s.text);
  if (s.url && s.title) embed.setURL(s.url);
  if (s.image) embed.setImage(s.image);
  if (s.thumbnail) embed.setThumbnail(s.thumbnail);
  if (s.footer) embed.setFooter({ text: s.footer });
  if (s.author) embed.setAuthor({ name: s.author });
  if (s.timestamp) embed.setTimestamp();
  if (s.fields.length) embed.addFields(s.fields);
  const components = s.buttons.length ? [new ActionRowBuilder().addComponents(s.buttons.map((button) => {
    const b = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(button.label).setURL(button.url);
    if (button.emoji) b.setEmoji(button.emoji);
    return b;
  }))] : [];
  return {
    content: s.pingRoleId ? `<@&${s.pingRoleId}>` : undefined,
    embeds: [embed],
    components,
    allowedMentions: { roles: s.pingRoleId ? [s.pingRoleId] : [] },
  };
}

module.exports = { build, clean, colorNumber, isUrl };
