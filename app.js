const form = document.getElementById('searchForm');
const input = document.getElementById('query');
const resultsEl = document.getElementById('results');
const resultsTitle = document.getElementById('resultsTitle');
const statusEl = document.getElementById('status');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const template = document.getElementById('resultTemplate');
const quickChips = document.querySelectorAll('.chip');

function getDisplayHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'website';
  }
}

function setLoading(isLoading) {
  loadingEl.hidden = !isLoading;
  resultsEl.hidden = isLoading;
  statusEl.textContent = isLoading ? 'Searching' : 'Ready';
}

function setError(message) {
  errorEl.hidden = !message;
  errorEl.textContent = message || '';
}

function clearResults() {
  resultsEl.innerHTML = '';
}

function renderEmptyState() {
  clearResults();
  resultsEl.hidden = false;
  resultsEl.innerHTML = `
    <article class="result-card result-card--empty" style="grid-column: 1 / -1;">
      <span class="rank">Awaiting a search</span>
      <h3>Tell me the purpose of the website you need.</h3>
      <p class="snippet">Examples: convert PNG to JPG, compress a PDF, generate a resume, or remove image backgrounds.</p>
    </article>
  `;
}

function renderResults(query, results) {
  clearResults();
  resultsEl.hidden = false;

  if (!results.length) {
    resultsEl.innerHTML = `
      <article class="result-card result-card--empty" style="grid-column: 1 / -1;">
        <span class="rank">No live matches</span>
        <h3>Try a more specific search.</h3>
        <p class="snippet">The search service could not find enough public results for "${query}".</p>
      </article>
    `;
    return;
  }

  results.forEach((result, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.rank').textContent = `#${index + 1}`;
    card.querySelector('.badge').textContent = getDisplayHost(result.url);
    card.querySelector('h3').textContent = result.title || 'Untitled result';
    card.querySelector('.snippet').textContent = result.snippet || 'Open this site to see whether it fits your task.';
    const link = card.querySelector('a');
    link.href = result.url;
    link.textContent = 'Open website';
    resultsEl.appendChild(card);
  });
}

async function search(query) {
  const normalized = query.trim();
  if (!normalized) {
    setError('Please enter what you want the website to do.');
    return;
  }

  setError('');
  setLoading(true);
  resultsTitle.textContent = `Best websites for “${normalized}”`;

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(normalized)}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Search failed.');
    }

    if (data.error) {
      setError(data.error);
    }

    renderResults(normalized, data.results || []);
    statusEl.textContent = `${(data.results || []).length} results found`;
  } catch (error) {
    setError(error.message || 'Something went wrong while searching.');
    renderResults(normalized, []);
    statusEl.textContent = 'Search unavailable';
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  search(input.value);
});

quickChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    input.value = chip.textContent;
    search(input.value);
  });
});

renderEmptyState();
