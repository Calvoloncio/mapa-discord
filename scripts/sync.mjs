// Descarga miembros y roles con la API oficial y escribe public/data.json.
// El token solo vive aquí (variable de entorno). Sin token o con error -> datos de prueba.
import fs from 'node:fs';
try { process.loadEnvFile?.('.env'); } catch {}
const TOKEN = process.env.DISCORD_TOKEN, GUILD = process.env.GUILD_ID || '1562399304461590580';
const API = 'https://discord.com/api/v10';
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// id, nombre, alias (se compara con el nombre del rol, sin tildes). Ajusta si tus roles se llaman distinto.
const REGIONS = [
  ['andalucia', 'Andalucía', ['andalucia']], ['aragon', 'Aragón', ['aragon']],
  ['asturias', 'Asturias', ['asturias']], ['baleares', 'Islas Baleares', ['baleares', 'illes balears']],
  ['canarias', 'Canarias', ['canarias']], ['cantabria', 'Cantabria', ['cantabria']],
  ['clm', 'Castilla-La Mancha', ['castilla la mancha']], ['cyl', 'Castilla y León', ['castilla y leon', 'castilla leon']],
  ['cataluna', 'Cataluña', ['cataluna', 'catalunya']], ['valencia', 'C. Valenciana', ['valenciana', 'valencia']],
  ['extremadura', 'Extremadura', ['extremadura']], ['galicia', 'Galicia', ['galicia']],
  ['madrid', 'Madrid', ['madrid']], ['murcia', 'Murcia', ['murcia']], ['navarra', 'Navarra', ['navarra']],
  ['paisvasco', 'País Vasco', ['pais vasco', 'euskadi']], ['larioja', 'La Rioja', ['rioja']],
  ['ceuta', 'Ceuta', ['ceuta']], ['melilla', 'Melilla', ['melilla']],
];
const regionOf = n => (REGIONS.find(r => r[2].some(a => norm(n).includes(a))) || [])[0] || null;
const genderOf = n => /chica|mujer|femenin|female/.test(norm(n)) ? 'f' : /chico|hombre|masculin|male/.test(norm(n)) ? 'm' : null;

async function get(path) {
  const r = await fetch(API + path, { headers: { Authorization: `Bot ${TOKEN}` } });
  if (!r.ok) throw new Error(`${path} -> ${r.status} ${await r.text()}`);
  return r.json();
}
async function live() {
  if (!TOKEN) throw new Error('Falta DISCORD_TOKEN');
  const [guild, roles] = await Promise.all([get(`/guilds/${GUILD}`), get(`/guilds/${GUILD}/roles`)]);
  const byId = new Map(roles.map(r => [r.id, r.name]));
  const members = []; let after = '0';
  for (;;) {
    const page = await get(`/guilds/${GUILD}/members?limit=1000&after=${after}`);
    for (const m of page) {
      if (m.user.bot) continue;
      const names = m.roles.map(id => byId.get(id) || '');
      members.push({
        id: m.user.id, name: m.nick || m.user.global_name || m.user.username,
        avatar: m.avatar ? `https://cdn.discordapp.com/guilds/${GUILD}/users/${m.user.id}/avatars/${m.avatar}.png?size=64`
          : m.user.avatar ? `https://cdn.discordapp.com/avatars/${m.user.id}/${m.user.avatar}.png?size=64` : null,
        g: names.map(genderOf).find(Boolean) || 'x', r: names.map(regionOf).find(Boolean) || null,
      });
    }
    if (page.length < 1000) break;
    after = page[page.length - 1].user.id;
  }
  return { demo: false, guild: guild.name, members };
}
function demo() {
  const w = [14, 5, 2, 3, 2, 2, 4, 5, 12, 10, 2, 5, 16, 4, 2, 4, 1, .3, .3];
  const pick = () => { let x = Math.random() * w.reduce((a, b) => a + b), i = 0; while ((x -= w[i]) > 0) i++; return REGIONS[i][0]; };
  const members = Array.from({ length: 240 }, (_, i) => ({
    id: String(i), name: 'Usuario' + (i + 1), avatar: null,
    g: ['m', 'f', 'x'][Math.random() < .45 ? 0 : Math.random() < .8 ? 1 : 2], r: Math.random() < .9 ? pick() : null }));
  return { demo: true, guild: 'Servidor de prueba', members };
}
let out, error = null;
try { out = await live(); } catch (e) {
  error = e.message; console.error('Discord no disponible:', error);
  let prev = null; try { prev = JSON.parse(fs.readFileSync('public/data.json', 'utf8')); } catch {}
  out = prev && prev.demo === false ? prev : demo();
}
if (!error || out.demo) out.updated = new Date().toISOString();
out.error = error;
out.regions = REGIONS.map(([id, name, alias]) => ({ id, name, alias }));
fs.writeFileSync('public/data.json', JSON.stringify(out));
console.log(`${out.members.length} miembros (${out.demo ? 'PRUEBA' : 'reales'})`);
