'use strict';
const { authRequired, isAuthed, checkPassword, authCookieHeader } = require('../lib/auth');

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    sendJson(res, 200, { required: authRequired(), authed: isAuthed(req) });
    return;
  }
  if (req.method === 'POST') {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    if (!checkPassword(body && body.password)) {
      sendJson(res, 401, { error: '비밀번호가 맞지 않아요.' });
      return;
    }
    res.setHeader('Set-Cookie', authCookieHeader(req));
    sendJson(res, 200, { ok: true });
    return;
  }
  sendJson(res, 405, { error: 'method not allowed' });
};
