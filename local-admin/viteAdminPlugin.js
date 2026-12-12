import { Buffer } from 'node:buffer';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_PREFIX = '/__local-admin';
const MAX_DATA_BODY_BYTES = 5 * 1024 * 1024;
const MAX_UPLOAD_BODY_BYTES = 8 * 1024 * 1024;
const WEBP_DATA_URL_PREFIX = 'data:image/webp;base64,';

const ALLOWED_REMOTE_ADDRS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const ALLOWED_UPLOAD_FOLDERS = new Set([
  'projects',
  'certificates',
  'achievements',
  'experiences',
  'profile',
]);

const DATA_FILES = {
  projects: { path: 'src/data/projects.json', type: 'array' },
  certificates: { path: 'src/data/certificates.json', type: 'array' },
  achievements: { path: 'src/data/achievements.json', type: 'array' },
  experiences: { path: 'src/data/experiences.json', type: 'array' },
  skills: { path: 'src/data/skills.json', type: 'array' },
  techStack: { path: 'src/data/tech-stack.json', type: 'array' },
  profile: { path: 'src/data/profile.json', type: 'object' },
  contacts: { path: 'src/data/contacts.json', type: 'object' },
  localizedId: { path: 'src/data/localized-id.json', type: 'object' },
};

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function isLocalRequest(req) {
  const remoteAddress = req.socket?.remoteAddress || '';
  if (!ALLOWED_REMOTE_ADDRS.has(remoteAddress)) {
    return false;
  }
  const host = String(req.headers.host || '').trim().toLowerCase();
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeSlug(rawName) {
  const cleaned = String(rawName || '')
    .trim()
    .replace(/\.(png|jpe?g|webp|gif)$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || String(Date.now());
}

function readJsonBody(req, maxBytes, limitLabel) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const fail = (statusCode, message) => {
      if (settled) return;
      settled = true;
      reject({ statusCode, message });
    };

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        req.destroy();
        fail(413, `Ukuran data melebihi batas maksimal ${limitLabel}.`);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        reject({ statusCode: 400, message: 'Body permintaan tidak boleh kosong.' });
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject({ statusCode: 400, message: 'Body permintaan bukan JSON yang valid.' });
      }
    });

    req.on('error', () => {
      fail(400, 'Gagal membaca body permintaan.');
    });
  });
}

async function listTechIcons(rootDir) {
  const iconsDir = path.join(rootDir, 'public', 'tech-icons');
  try {
    const entries = await fs.readdir(iconsDir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
      .map((entry) => `/tech-icons/${entry.name}`)
      .sort((a, b) => a.localeCompare(b));
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function handleGetData(res, rootDir) {
  const entries = await Promise.all(
    Object.entries(DATA_FILES).map(async ([key, meta]) => {
      const absPath = path.join(rootDir, meta.path);
      const raw = await fs.readFile(absPath, 'utf8');
      return [key, JSON.parse(raw)];
    }),
  );
  const data = Object.fromEntries(entries);
  const techIcons = await listTechIcons(rootDir);
  sendJson(res, 200, { data, techIcons });
}

async function handlePutData(req, res, rootDir, key) {
  const meta = Object.prototype.hasOwnProperty.call(DATA_FILES, key) ? DATA_FILES[key] : null;
  if (!meta) {
    sendJson(res, 400, { error: 'Kunci data tidak dikenal.' });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req, MAX_DATA_BODY_BYTES, '5 MB');
  } catch (err) {
    sendJson(res, err.statusCode || 400, { error: err.message || 'Permintaan tidak valid.' });
    return;
  }

  if (!isPlainObject(body) || !Object.prototype.hasOwnProperty.call(body, 'value')) {
    sendJson(res, 400, { error: 'Body JSON wajib memiliki properti "value".' });
    return;
  }

  const { value } = body;
  if (meta.type === 'array' && !Array.isArray(value)) {
    sendJson(res, 400, { error: `Data untuk "${key}" harus berupa array.` });
    return;
  }
  if (meta.type === 'object' && !isPlainObject(value)) {
    sendJson(res, 400, { error: `Data untuk "${key}" harus berupa objek.` });
    return;
  }

  const absPath = path.join(rootDir, meta.path);
  await fs.writeFile(absPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  sendJson(res, 200, { ok: true, key, file: meta.path });
}

async function handleUpload(req, res, rootDir) {
  let body;
  try {
    body = await readJsonBody(req, MAX_UPLOAD_BODY_BYTES, '8 MB');
  } catch (err) {
    sendJson(res, err.statusCode || 400, { error: err.message || 'Permintaan unggahan tidak valid.' });
    return;
  }

  if (!isPlainObject(body)) {
    sendJson(res, 400, { error: 'Body unggahan harus berupa objek JSON.' });
    return;
  }

  const { folder, filename, dataUrl } = body;
  if (typeof folder !== 'string' || !ALLOWED_UPLOAD_FOLDERS.has(folder)) {
    sendJson(res, 400, {
      error: 'Folder tujuan tidak valid. Pilih projects, certificates, achievements, experiences, atau profile.',
    });
    return;
  }

  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(WEBP_DATA_URL_PREFIX)) {
    sendJson(res, 400, {
      error: 'Format gambar harus berupa data URL WebP (data:image/webp;base64,...).',
    });
    return;
  }

  const base64Payload = dataUrl.slice(WEBP_DATA_URL_PREFIX.length).replace(/\s+/g, '');
  if (!base64Payload || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64Payload)) {
    sendJson(res, 400, { error: 'Data gambar base64 tidak valid atau kosong.' });
    return;
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (buffer.length === 0) {
    sendJson(res, 400, { error: 'Hasil decode gambar WebP kosong.' });
    return;
  }

  const slug = sanitizeSlug(filename);
  const publicPath = folder === 'profile' ? '/profile.webp' : `/assets/images/${folder}/${slug}.webp`;
  const destPath = path.join(rootDir, 'public', publicPath.replace(/^\//, ''));

  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buffer);
  sendJson(res, 200, { ok: true, path: publicPath });
}

export function viteAdminPlugin() {
  return {
    name: 'local-admin-plugin',
    apply: 'serve',
    configureServer(server) {
      const rootDir = server.config?.root || DEFAULT_ROOT;

      server.middlewares.use(async (req, res, next) => {
        const parsedUrl = new URL(req.url || '/', 'http://localhost');
        const pathname = parsedUrl.pathname;

        if (pathname !== PLUGIN_PREFIX && !pathname.startsWith(`${PLUGIN_PREFIX}/`)) {
          next();
          return;
        }

        if (!isLocalRequest(req)) {
          sendJson(res, 403, {
            error: 'Akses ditolak. Endpoint admin lokal hanya diizinkan dari localhost.',
          });
          return;
        }

        try {
          if (req.method === 'GET' && pathname === `${PLUGIN_PREFIX}/data`) {
            await handleGetData(res, rootDir);
            return;
          }

          const putMatch = pathname.match(/^\/__local-admin\/data\/([^/]+)$/);
          if (req.method === 'PUT' && putMatch) {
            await handlePutData(req, res, rootDir, decodeURIComponent(putMatch[1]));
            return;
          }

          if (req.method === 'POST' && pathname === `${PLUGIN_PREFIX}/upload`) {
            await handleUpload(req, res, rootDir);
            return;
          }

          sendJson(res, 404, {
            error: 'Endpoint atau metode permintaan admin lokal tidak ditemukan.',
          });
        } catch {
          sendJson(res, 500, {
            error: 'Terjadi kesalahan saat memproses berkas data lokal.',
          });
        }
      });
    },
  };
}

export default viteAdminPlugin;
