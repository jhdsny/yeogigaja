'use strict';
const { requireAuth } = require('../lib/auth');
const { readMarks, writeMarks, storageKind } = require('../lib/store');
const places = require('../data/places.json');

const VALID_IDS = new Set(places.map((p) => p.id));

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

module.exports = async (req, res) => {
  if (!requireAuth(req, res)) return;
  try {
    if (req.method === 'GET') {
      sendJson(res, 200, { marks: await readMarks(), storage: storageKind() });
      return;
    }
    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = {}; }
      }
      const { id, want, visited, deleted } = body || {};
      if (!VALID_IDS.has(id)) {
        sendJson(res, 400, { error: '알 수 없는 장소 id예요.' });
        return;
      }
      const marks = await readMarks();
      const current = { ...(marks[id] || {}) };
      if (typeof want === 'boolean') current.want = want;
      if (typeof visited === 'boolean') current.visited = visited;
      if (typeof deleted === 'boolean') current.deleted = deleted;
      current.updated_at = new Date().toISOString();
      if (!current.want && !current.visited && !current.deleted) delete marks[id];
      else marks[id] = current;
      await writeMarks(marks);
      sendJson(res, 200, { marks, storage: storageKind() });
      return;
    }
    sendJson(res, 405, { error: 'method not allowed' });
  } catch (err) {
    sendJson(res, 500, { error: '저장에 실패했어요.', detail: String(err && err.message || err) });
  }
};
