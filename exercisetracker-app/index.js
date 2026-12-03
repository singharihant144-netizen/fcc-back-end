const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()
app.use(cors());
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
app.use(express.urlencoded({ extended: false }));
const User = mongoose.model('User', new mongoose.Schema({ username: { type: String, required: true }, log: [{ description: String, duration: Number, date: Date }] }));
app.post('/api/users', function(req, res) {
  var u = new User({ username: req.body.username });
  u.save(function(err, d) { if (err) return res.json({ error: 'unknown user' }); res.json({ username: d.username, _id: d._id }); });
});
app.get('/api/users', function(req, res) {
  User.find({}, 'username', function(err, us) { if (err) return res.json({ error: 'unknown user' }); res.json(us); });
});
app.post('/api/users/:_id/exercises', function(req, res) {
  var d = req.body.date ? new Date(req.body.date) : new Date();
  User.findById(req.params._id, function(err, u) {
    if (err || u === null) return res.json({ error: 'unknown user' });
    u.log.push({ description: req.body.description, duration: parseInt(req.body.duration), date: d });
    u.save(function(err, s) { if (err) return res.json({ error: 'unknown user' }); res.json({ username: s.username, description: req.body.description, duration: parseInt(req.body.duration), date: d.toDateString(), _id: s._id }); });
  });
});
app.get('/api/users/:_id/logs', function(req, res) {
  User.findById(req.params._id, function(err, u) {
    if (err || u === null) return res.json({ error: 'unknown user' });
    var log = u.log;
    if (req.query.from) { var f = new Date(req.query.from); log = log.filter(function(e) { return e.date >= f; }); }
    if (req.query.to) { var t = new Date(req.query.to); log = log.filter(function(e) { return e.date <= t; }); }
    if (req.query.limit) { log = log.slice(0, parseInt(req.query.limit)); }
    var out = log.map(function(e) { return { description: e.description, duration: e.duration, date: e.date.toDateString() }; });
    res.json({ username: u.username, count: out.length, _id: u._id, log: out });
  });
});

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});





const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
