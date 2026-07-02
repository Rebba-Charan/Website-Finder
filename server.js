import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = __dirname;
const port = process.env.PORT || 3000;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8'
};

function normalizeQuery(query) {
  return query.trim().replace(/\s+/g, ' ');
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#([0-9]+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function resolveDuckDuckGoUrl(url) {
  try {
    const normalizedUrl = url.startsWith('//') ? `https:${url}` : url;
    const parsedUrl = new URL(normalizedUrl);

    if (parsedUrl.hostname.includes('duckduckgo.com') && parsedUrl.pathname === '/l/') {
      const directUrl = parsedUrl.searchParams.get('uddg');
      if (directUrl) {
        return decodeURIComponent(directUrl);
      }
    }

    if (parsedUrl.hostname.includes('duckduckgo.com') && parsedUrl.pathname === '/y.js') {
      return '';
    }

    return parsedUrl.toString();
  } catch {
    return url;
  }
}

function cleanTitle(title, url) {
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  })();

  if (!host) {
    return title;
  }

  const lowerTitle = title.toLowerCase();
  const hostIndex = lowerTitle.indexOf(host.toLowerCase());

  if (hostIndex > 0) {
    return title.slice(0, hostIndex).trim().replace(/[-–|]+\s*$/, '').trim();
  }

  return title;
}

function extractResults(html) {
  const results = [];
  const itemPattern = /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]{0,500}?<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
  const titleOnlyPattern = /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

  let match;
  while ((match = itemPattern.exec(html)) !== null && results.length < 5) {
    const url = resolveDuckDuckGoUrl(match[1]);
    if (!url) {
      continue;
    }
    const title = cleanTitle(stripTags(match[2]), url);
    const snippet = stripTags(match[3]);

    results.push({ title, url, snippet });
  }

  if (results.length < 5) {
    while ((match = titleOnlyPattern.exec(html)) !== null && results.length < 5) {
      const url = resolveDuckDuckGoUrl(match[1]);
      if (!url) {
        continue;
      }
      const title = cleanTitle(stripTags(match[2]), url);
      if (results.some((result) => result.url === url || result.title === title)) {
        continue;
      }

      results.push({
        title,
        url,
        snippet: ''
      });
    }
  }

  return results;
}

async function searchWebsites(query) {
  const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const response = await fetch(searchUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
    }
  });

  if (!response.ok) {
    throw new Error(`Search request failed with status ${response.status}`);
  }

  const html = await response.text();
  return extractResults(html);
}

const server = createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);

  if (requestUrl.pathname === '/api/search') {
    const query = normalizeQuery(requestUrl.searchParams.get('q') || '');

    if (!query) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Please enter a purpose to search for.' }));
      return;
    }

    try {
      const results = await searchWebsites(query);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ query, results }));
    } catch (error) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({
        query,
        results: [],
        error: 'Unable to fetch live results right now. Try again in a moment.'
      }));
    }
    return;
  }

  const filePath = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const fullPath = join(publicDir, filePath);

  try {
    const file = await readFile(fullPath);
    res.writeHead(200, { 'Content-Type': mimeTypes[extname(fullPath)] || 'text/plain; charset=utf-8' });
    res.end(file);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(port, () => {
  console.log(`Website Finder running at http://localhost:${port}`);
});
