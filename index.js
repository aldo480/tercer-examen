const express = require('express');
const cors = require('cors');
const { URL } = require('url');
const app = express();

// Base de datos en memoria (en un proyecto real usarías MongoDB u otra DB)
const urlDatabase = {};
let shortUrlCounter = 1;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// POST /api/shorturl - Crear short URL
app.post('/api/shorturl', (req, res) => {
  // 1. Validar que existe la URL en el body
  if (!req.body?.url) {
    return res.json({ error: 'invalid url' });
  }

  const { url } = req.body;

  // 2. Validar formato de URL
  try {
    const urlObj = new URL(url);
    
    // 3. Validar protocolo (solo http/https)
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return res.json({ error: 'invalid url' });
    }

    // 4. Crear short URL
    const shortUrl = shortUrlCounter++;
    urlDatabase[shortUrl] = url;

    // 5. Responder con los datos
    res.json({
      original_url: url,
      short_url: shortUrl
    });

  } catch (err) {
    res.json({ error: 'invalid url' });
  }
});

// GET /api/shorturl/:short_url - Redireccionamiento
app.get('/api/shorturl/:short_url', (req, res) => {
  const { short_url } = req.params;
  const originalUrl = urlDatabase[short_url];

  if (originalUrl) {
    // Redirección permanente (301) o temporal (302)
    res.redirect(originalUrl);
  } else {
    res.status(404).json({ error: 'Short URL not found' });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});