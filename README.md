# Website Finder

Website Finder is a polished vanilla HTML, CSS, and JavaScript app with a lightweight Node.js API. It lets users describe the purpose of a website, then returns the best five live results with titles, snippets, and direct links.

## What It Does

- Search by intent instead of brand name.
- Return the top 5 relevant websites for a task.
- Keep the interface fast, clean, and mobile-friendly.
- Open each result directly without redirect issues.

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- DuckDuckGo HTML search endpoint for live result discovery

## Features

- Modern glass-style UI with strong typography and responsive layouts.
- Quick example chips for common website tasks.
- Live search results rendered as elegant cards.
- Direct outbound links to the actual websites.
- Clear loading, empty, and error states.

## Project Structure

- `index.html` - page structure and content
- `styles.css` - full visual design system
- `app.js` - client-side search and rendering logic
- `server.js` - Node server and search API

## Run Locally

```bash
npm install
npm start
```

Then open:

```bash
http://localhost:3000
```

## How To Use

1. Type a website purpose into the search box.
2. Press Search or click one of the example chips.
3. Review the best five results and open the one you want.

Example searches:

- convert png to jpg
- compress a pdf
- remove image background
- generate ai logos

## API

### `GET /api/search?q=...`

Returns a JSON payload like:

```json
{
	"query": "convert png to jpg",
	"results": [
		{
			"title": "PNG to JPEG Converter",
			"url": "https://www.freeconvert.com/png-to-jpeg",
			"snippet": "PNG to JPEG converter..."
		}
	]
}
```

## Notes

- The API depends on live web search results, so occasional rate limits or upstream changes can affect output.
- The app is designed to prefer direct destination URLs instead of redirect links.

## License

No license has been added yet. Add one if you want this project to be shared or reused publicly.
