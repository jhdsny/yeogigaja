'use strict';
const { requireAuth } = require('../lib/auth');
// Place data lives in data/places.json so a sync job can refresh just that
// file (new DM reels) and redeploy. It is served through this API so the
// password gate actually protects it.
const places = require('../data/places.json');

module.exports = async (req, res) => {
  if (!requireAuth(req, res)) return;
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, max-age=300');
  res.end(JSON.stringify(places));
};
