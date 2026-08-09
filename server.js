import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { saveUrl, getUrlByCode, incrementClicks, getAllUrls, deleteUrlByCode } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Utility function to generate unique 6-character code
const generateShortCode = (length = 6) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// URL Validation helper
const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
};

// 1. API: Shorten URL
app.post('/api/shorten', async (req, res) => {
  try {
    let { originalUrl, customAlias } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'Please provide a URL to shorten' });
    }

    originalUrl = originalUrl.trim();
    if (!originalUrl.startsWith('http://') && !originalUrl.startsWith('https://')) {
      originalUrl = 'https://' + originalUrl;
    }

    if (!isValidUrl(originalUrl)) {
      return res.status(400).json({ error: 'Invalid URL format. Please enter a valid Web address.' });
    }

    let shortCode = customAlias ? customAlias.trim() : '';

    if (shortCode) {
      // Validate custom alias format (letters, numbers, hyphens, 3-20 chars)
      const aliasRegex = /^[a-zA-Z0-9_-]{3,20}$/;
      if (!aliasRegex.test(shortCode)) {
        return res.status(400).json({ 
          error: 'Custom alias must be 3-20 characters long and contain only letters, numbers, hyphens, or underscores.' 
        });
      }

      // Check collision
      const existing = await getUrlByCode(shortCode);
      if (existing) {
        return res.status(409).json({ error: 'This custom short alias is already taken. Please try another one.' });
      }
    } else {
      // Generate unique random code
      let attempts = 0;
      do {
        shortCode = generateShortCode();
        const existing = await getUrlByCode(shortCode);
        if (!existing) break;
        attempts++;
      } while (attempts < 10);
    }

    await saveUrl(shortCode, originalUrl);
    const host = req.get('host');
    const protocol = req.protocol;
    const shortUrl = `${protocol}://${host}/${shortCode}`;

    res.status(201).json({
      success: true,
      shortCode,
      shortUrl,
      originalUrl,
      clicks: 0,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error in /api/shorten:', error);
    res.status(500).json({ error: 'Internal Server Error. Failed to shorten URL.' });
  }
});

// 2. API: Get all URLs for dashboard
app.get('/api/urls', async (req, res) => {
  try {
    const urls = await getAllUrls();
    const host = req.get('host');
    const protocol = req.protocol;

    const formattedUrls = urls.map(item => ({
      ...item,
      shortUrl: `${protocol}://${host}/${item.short_code}`
    }));

    res.json({ success: true, data: formattedUrls });
  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({ error: 'Failed to retrieve URLs.' });
  }
});

// 3. API: Get single URL details
app.get('/api/urls/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const urlRecord = await getUrlByCode(code);
    if (!urlRecord) {
      return res.status(404).json({ error: 'Short URL not found.' });
    }

    const host = req.get('host');
    const protocol = req.protocol;

    res.json({
      success: true,
      data: {
        ...urlRecord,
        shortUrl: `${protocol}://${host}/${urlRecord.short_code}`
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch URL details.' });
  }
});

// 4. API: Delete short URL
app.delete('/api/urls/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const deleted = await deleteUrlByCode(code);
    if (deleted === 0) {
      return res.status(404).json({ error: 'Short URL not found.' });
    }
    res.json({ success: true, message: `Short code '${code}' deleted successfully.` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete URL.' });
  }
});

// 5. REDIRECT ROUTE: GET /:code
app.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;

    // Ignore requests to static files or favicon
    if (code === 'favicon.ico' || code.includes('.')) {
      return res.status(404).end();
    }

    const urlRecord = await getUrlByCode(code);

    if (urlRecord) {
      // Increment click count & update timestamp asynchronously
      await incrementClicks(code);
      // Perform 302 HTTP redirect to destination URL
      return res.redirect(302, urlRecord.original_url);
    } else {
      return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
    }
  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).send('Server Error during redirect.');
  }
});

app.listen(PORT, () => {
  console.log(`🚀 URL Shortener server is running at http://localhost:${PORT}`);
});
