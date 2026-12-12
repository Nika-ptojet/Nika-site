#!/usr/bin/env node
// NIKA DECO — crée la base, les tables, colonnes, index et buckets dans Appwrite.
// Relançable sans risque : ce qui existe déjà est ignoré.
//
// Variables : APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, APPWRITE_DATABASE_ID (ID de votre base existante)
// Usage : node scripts/setupAppwrite.mjs --dry   (affiche le plan, n'écrit rien)
//         node scripts/setupAppwrite.mjs         (applique)

const DRY = process.argv.includes('--dry');
const ENDPOINT = (process.env.APPWRITE_ENDPOINT || '').replace(/\/$/, '');
const PROJECT = process.env.APPWRITE_PROJECT_ID;
const KEY = process.env.APPWRITE_API_KEY;
const DB = process.env.APPWRITE_DATABASE_ID || 'nika_deco';
if (!DRY && !process.env.APPWRITE_DATABASE_ID) console.warn('APPWRITE_DATABASE_ID absent : utilisation de "nika_deco".');

if (!DRY && (!ENDPOINT || !PROJECT || !KEY)) {
  console.error('Manque APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID ou APPWRITE_API_KEY.');
  process.exit(1);
}

// Rôle admin = utilisateur Appwrite portant le label "admin".
const ADMIN = 'label:admin';
const adminAll = ['read', 'update', 'delete'].map((a) => `${a}("${ADMIN}")`);
const PERMS = {
  // le client (sans compte) peut créer ; seul l'admin lit/modifie
  publicCreate: ['create("any")', ...adminAll],
  adminOnly: ['create', ...['read', 'update', 'delete']].map((a) => `${a}("${ADMIN}")`),
  // tout le monde lit ; seul l'admin écrit
  publicRead: ['read("any")', `create("${ADMIN}")`, `update("${ADMIN}")`, `delete("${ADMIN}")`],
};

const s = (key, size, required = false, extra = {}) => ({ t: 'string', key, size, required, ...extra });
const dt = (key, required = false) => ({ t: 'datetime', key, required });
const bool = (key, def) => ({ t: 'boolean', key, required: false, default: def });
const int = (key, def, min, max) => ({ t: 'integer', key, required: false, default: def, min, max });

const TABLES = [
  {
    id: 'requests',
    name: 'Demandes',
    permissions: PERMS.publicCreate,
    columns: [
      s('category', 30, true), // decoration | evenement | petites_prestations
      s('small_services', 40, false, { array: true }), // mascotte, emballage_cadeau, bouquet_synthetique, bouquet_naturel, coffret_argent
      s('client_name', 120, true),
      s('client_phone', 30, true),
      s('event_type', 120),
      s('description', 5000),
      s('location', 300),
      dt('desired_date'),
      s('desired_time', 10),
      s('file_ids', 36, false, { array: true }), // fichiers du bucket nika-files
      s('model_refs', 36, false, { array: true }), // ids de gallery_items choisis
      s('source', 20, false, { default: 'site' }), // site | whatsapp
      s('status', 20, false, { default: 'nouvelle' }), // nouvelle | en_cours | terminee
      s('admin_note', 2000),
    ],
    indexes: [
      { key: 'idx_status', columns: ['status'] },
      { key: 'idx_category', columns: ['category'] },
      { key: 'idx_desired_date', columns: ['desired_date'] },
    ],
  },
  {
    id: 'daily_notes',
    name: 'Points journaliers',
    permissions: PERMS.adminOnly,
    columns: [s('content', 2000, true), s('status', 20, false, { default: 'en_cours' })], // en_cours | complet
    indexes: [{ key: 'idx_status', columns: ['status'] }],
  },
  {
    id: 'appointments',
    name: 'Rappels et prestations',
    permissions: PERMS.adminOnly,
    columns: [
      s('title', 200, true),
      s('client_name', 120),
      s('location', 300),
      dt('scheduled_at', true),
      s('note', 2000),
      bool('done', false),
      s('request_id', 36), // lien optionnel vers une demande
      bool('visible_to_agents', false), // partagé aux agents de terrain (droit de lecture par ligne)
    ],
    indexes: [
      { key: 'idx_scheduled_at', columns: ['scheduled_at'] },
      { key: 'idx_done', columns: ['done'] },
      { key: 'idx_visible_to_agents', columns: ['visible_to_agents'] },
    ],
    rowSecurity: true,
  },
  {
    id: 'suggestions',
    name: 'Suggestions',
    permissions: PERMS.publicCreate,
    columns: [s('name', 120), s('contact', 60), s('message', 3000, true)],
    indexes: [],
  },
  {
    id: 'gallery_items',
    name: 'Réalisations et modèles',
    permissions: PERMS.publicRead,
    columns: [
      s('title', 150, true),
      s('category', 30, true), // decoration | evenement | fleurs | petites_prestations
      s('media_type', 10, true), // image | video
      s('file_id', 36, true), // fichier du bucket nika-files (envoyé avec read("any"))
      s('description', 1000),
      int('position', 0, 0, 100000),
      bool('published', true),
    ],
    indexes: [
      { key: 'idx_category', columns: ['category'] },
      { key: 'idx_position', columns: ['position'] },
      { key: 'idx_published', columns: ['published'] },
    ],
  },
  {
    id: 'journal_days',
    name: 'Journal : journées',
    permissions: PERMS.adminOnly,
    columns: [s('date', 10, true), bool('closed', false)],
    indexes: [{ key: 'idx_date', columns: ['date'] }],
  },
  {
    id: 'journal_notes',
    name: 'Journal : notes',
    permissions: PERMS.adminOnly,
    columns: [s('day_id', 36, true), s('content', 3000, true)],
    indexes: [{ key: 'idx_day_id', columns: ['day_id'] }],
  },
  {
    id: 'cash_entries',
    name: 'Caisse',
    permissions: PERMS.adminOnly,
    columns: [
      s('type', 10, true), // entree | sortie
      int('amount', undefined, 0, 1_000_000_000),
      s('reason', 300, true),
      dt('date', true),
      s('request_id', 36),
      s('client_name', 120),
      s('payment_method', 20, false, { default: 'especes' }),
      s('note', 1000),
    ],
    indexes: [{ key: 'idx_date', columns: ['date'] }],
  },
];

const MB = 1024 * 1024;
// Offre gratuite : un seul bucket. Il sert aux fichiers des clients ET à la galerie.
// Droits du bucket : tout le monde peut déposer, seul l'admin peut tout lire/modifier.
// Les fichiers de la galerie sont envoyés par l'admin avec la permission read("any") sur le fichier.
const BUCKETS = [
  {
    id: 'nika-files',
    name: 'Fichiers NIKA DECO',
    permissions: PERMS.publicCreate,
    fileSecurity: true,
    maximumFileSize: 50_000_000,
    allowedFileExtensions: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'mp4', 'mov', 'webm', 'pdf', 'doc', 'docx'],
  },
];

async function api(method, path, body) {
  const res = await fetch(`${ENDPOINT}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Appwrite-Project': PROJECT, 'X-Appwrite-Key': KEY },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { message: text }; }
  if (!res.ok) {
    const e = new Error(data.message || res.statusText);
    e.status = res.status;
    throw e;
  }
  return data;
}

async function ensure(label, fn) {
  if (DRY) return console.log(`  · ${label}`);
  try {
    await fn();
    console.log(`  ✓ ${label}`);
  } catch (e) {
    if (e.status === 409) return console.log(`  = ${label} (déjà présent)`);
    throw new Error(`${label} : ${e.message}`);
  }
}

async function waitColumns(table, keys) {
  for (const key of keys) {
    for (let i = 0; i < 60; i++) {
      const c = await api('GET', `/tablesdb/${DB}/tables/${table}/columns/${key}`);
      if (c.status === 'available') break;
      if (c.status === 'failed') throw new Error(`colonne ${table}.${key} en échec`);
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function main() {
  console.log(DRY ? 'MODE CONTRÔLE : rien n\'est écrit.\n' : `Projet ${PROJECT} — base "${DB}"\n`);

  // L'offre gratuite n'autorise qu'une base : si elle existe déjà (créée dans la console), on la réutilise.
  let dbExists = false;
  if (!DRY) {
    try {
      await api('GET', `/tablesdb/${DB}`);
      dbExists = true;
      console.log(`  = Base de données ${DB} (existante, réutilisée)`);
    } catch (e) {
      if (e.status !== 404) throw new Error(`Lecture de la base ${DB} : ${e.message}`);
    }
  }
  if (!dbExists) {
    await ensure(`Base de données ${DB}`, () => api('POST', '/tablesdb', { databaseId: DB, name: 'NIKA DECO' }));
  }

  for (const t of TABLES) {
    console.log(`\nTable ${t.id}`);
    await ensure('table', () =>
      api('POST', `/tablesdb/${DB}/tables`, {
        tableId: t.id, name: t.name, permissions: t.permissions, rowSecurity: t.rowSecurity ?? false, enabled: true,
      }),
    );
    for (const { t: type, ...c } of t.columns) {
      const body = { ...c };
      if (type !== 'string') delete body.size;
      await ensure(`colonne ${c.key} (${type})`, () => api('POST', `/tablesdb/${DB}/tables/${t.id}/columns/${type}`, body));
    }
    if (!DRY) await waitColumns(t.id, t.columns.map((c) => c.key));
    for (const ix of t.indexes) {
      await ensure(`index ${ix.key}`, () =>
        api('POST', `/tablesdb/${DB}/tables/${t.id}/indexes`, { key: ix.key, type: 'key', columns: ix.columns }),
      );
    }
  }

  for (const b of BUCKETS) {
    console.log(`\nBucket ${b.id}`);
    await ensure('bucket', () =>
      api('POST', '/storage/buckets', {
        bucketId: b.id, name: b.name, permissions: b.permissions, fileSecurity: b.fileSecurity, enabled: true,
        maximumFileSize: b.maximumFileSize, allowedFileExtensions: b.allowedFileExtensions,
        compression: 'none', encryption: true, antivirus: true,
      }),
    );
  }

  console.log('\nTerminé.');
}

main().catch((e) => {
  console.error('\nÉCHEC :', e.message);
  process.exit(1);
});
