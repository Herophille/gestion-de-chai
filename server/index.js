const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/contenants',  require('./routes/contenants'));
app.use('/api/produits',    require('./routes/produits'));
app.use('/api/emplacements',require('./routes/emplacements'));
app.use('/api/operations',  require('./routes/operations'));
app.use('/api/ref',         require('./routes/ref'));
app.use('/api/cuvees',      require('./routes/cuvees'));

// Serve built frontend in production
const publicDir = path.join(__dirname, 'public');
if (require('fs').existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
