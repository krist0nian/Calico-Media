const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const website = String(req.body.website || '').trim();
  const formLoadedAt = Number(req.body.formLoadedAt);
  const elapsed = Date.now() - formLoadedAt;

  // Silently discard suspected spam.
  if (
    website !== '' ||
    !Number.isFinite(formLoadedAt) ||
    elapsed < 3000 ||
    elapsed < 0
  ) {
    console.log('Contact discarded') // Testing log to verify that sendToSupport is not called for suspected spam
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  console.log('Contact accepted, calling sendToSupport'); // Testing log to verify that sendToSupport is called for valid submissions
  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
