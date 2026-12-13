// Основний файл сервера Express.js
require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');
const db = require('./db');
const links = require('./links');
const { generateCode, isValidUrl, isValidAlias } = require('./shortcode');

const app = express();
app.use(express.json());

// 1. Health Check
app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.json({ status: 'ok', db: 'up' });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

// 2. Swagger UI
const openapiPath = path.join(__dirname, '..', 'openapi.yaml');
const openapiDocument = yaml.load(fs.readFileSync(openapiPath, 'utf8'));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

// Допоміжна функція для помилок
function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

// 3. API Маршрути
app.post('/api/links', async (req, res, next) => {
  try {
    const { url, alias } = req.body || {};
    
    if (!isValidUrl(url)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'url must be a valid http(s) URL');
    }
    if (alias !== undefined && !isValidAlias(alias)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'alias must match format and not be reserved');
    }

    let code = alias;
    if (!code) {
      for (let attempt = 0; attempt < 5; attempt++) {
        code = generateCode();
        const existing = await links.getLink(code);
        if (!existing) break; // Знайшли вільний код
        code = null;
      }
      if (!code) {
        return sendError(res, 500, 'INTERNAL_ERROR', 'could not generate unique code');
      }
    }

    const link = await links.createLink({ code, url });
    res.status(201).location(`${process.env.BASE_URL}/api/links/${link.code}`).json(link);
  } catch (err) {
    if (err.errorCode === 'ALIAS_TAKEN') {
      return sendError(res, 409, 'ALIAS_TAKEN', 'Alias is already taken');
    }
    next(err);
  }
});

app.get('/api/links', async (req, res, next) => {
  try {
    const all = await links.listLinks();
    res.json(all);
  } catch (err) {
    next(err);
  }
});

app.get('/api/links/:code', async (req, res, next) => {
  try {
    const link = await links.getLink(req.params.code);
    if (!link) return sendError(res, 404, 'NOT_FOUND', 'Link not found');
    res.json(link);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/links/:code', async (req, res, next) => {
  try {
    const { url } = req.body || {};
    if (!isValidUrl(url)) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'url must be a valid http(s) URL');
    }
    const link = await links.updateLink(req.params.code, url);
    if (!link) return sendError(res, 404, 'NOT_FOUND', 'Link not found');
    res.json(link);
  } catch (err) {
    next(err);
  }
});

app.delete('/api/links/:code', async (req, res, next) => {
  try {
    const deleted = await links.deleteLink(req.params.code);
    if (!deleted) return sendError(res, 404, 'NOT_FOUND', 'Link not found');
    res.status(204).end(); // Відправляємо 204 без тіла
  } catch (err) {
    next(err);
  }
});

// 4. Редірект (має бути ПІСЛЯ /api та /docs)
app.get('/:code', async (req, res, next) => {
  try {
    const originalUrl = await links.registerVisit(req.params.code);
    if (!originalUrl) return sendError(res, 404, 'NOT_FOUND', 'Link not found');
    res.redirect(302, originalUrl);
  } catch (err) {
    next(err);
  }
});

// 5. Централізований обробник помилок
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'malformed JSON body' } });
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});