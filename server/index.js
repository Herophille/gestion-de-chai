const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/ref', require('./routes/ref'));
app.use('/api/emplacements', require('./routes/emplacements'));
app.use('/api/produits', require('./routes/produits'));
app.use('/api/contenants', require('./routes/contenants'));
app.use('/api/cuvees', require('./routes/cuvees'));
app.use('/api/operations', require('./routes/operations'));

const DIST = path.join(__dirname, '..', 'client', 'dist');
const fs = require('fs');
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get('*', (req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Serveur démarré sur le port ${PORT}`));
