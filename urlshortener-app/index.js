require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});
app.use(bodyParser.urlencoded({ extended: false }));

let urls = [];

app.post('/api/shorturl', function(req, res) {
  var original_url = req.body.url;
  var parsed;
  try { parsed = new URL(original_url); } catch (e) { return res.json({ error: 'invalid url' }); }
  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    dns.lookup(parsed.hostname, function(err) {
      if (err) { return res.json({ error: 'invalid url' }); }
      var found = urls.find(function(u) { return u.original_url === original_url; });
      if (found) { return res.json({ original_url: found.original_url, short_url: found.short_url }); }
      var short_url = urls.length + 1;
      urls.push({ original_url: original_url, short_url: short_url });
      res.json({ original_url: original_url, short_url: short_url });
    });
  } else {
    res.json({ error: 'invalid url' });
  }
});

app.get('/api/shorturl/:short_url', function(req, res) {
  var short = parseInt(req.params.short_url);
  var found = urls.find(function(u) { return u.short_url === short; });
  if (found) { return res.redirect(found.original_url); }
  res.json({ error: 'invalid url' });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
