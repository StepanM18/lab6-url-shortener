const db = require('./db');

function toLink(row) {
  const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
  return {
    code: row.code,
    url: row.url,
    shortUrl: `${baseUrl}/${row.code}`,
    createdAt: new Date(row.created_at).toISOString(),
    clicks: row.clicks,
  };
}

async function createLink({ code, url }) {
  try {
    const row = await db.one(
      `INSERT INTO links (code, url) VALUES ($1, $2)
       RETURNING code, url, created_at, clicks`, [code, url]);
    return toLink(row);
  } catch (err) {
    if (err.code === '23505') {
      const e = new Error('Alias already taken');
      e.errorCode = 'ALIAS_TAKEN';
      throw e;
    }
    throw err;
  }
}

async function getLink(code) {
  const row = await db.oneOrNone(
    `SELECT code, url, created_at, clicks FROM links WHERE code = $1`, [code]);
  return row ? toLink(row) : null;
}

async function listLinks() {
  const rows = await db.manyOrNone(
    `SELECT code, url, created_at, clicks FROM links ORDER BY created_at DESC`);
  return rows.map(toLink);
}

async function updateLink(code, url) {
  const row = await db.oneOrNone(
    `UPDATE links SET url = $2 WHERE code = $1
     RETURNING code, url, created_at, clicks`, [code, url]);
  return row ? toLink(row) : null;
}

async function deleteLink(code) {
  const result = await db.result(`DELETE FROM links WHERE code = $1`, [code]);
  return result.rowCount > 0;
}

async function registerVisit(code) {
  const row = await db.oneOrNone(
    `UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url`, [code]);
  return row ? row.url : null;
}

module.exports = { createLink, getLink, listLinks, updateLink, deleteLink, registerVisit };