# Website Finder

Find the best websites for a task by describing what you want to do. Website Finder is a polished vanilla HTML, CSS, and JavaScript app with a lightweight Node.js API that returns the top five live results with titles, snippets, and direct links.

## Highlights

- Search by purpose instead of brand name.
- Get five relevant websites fast.
- Open direct destination links without redirect issues.
- Enjoy a responsive, glass-style interface that feels polished on desktop and mobile.

## What It Does

- Search by intent instead of brand name.
- Return the top five relevant websites for a task.
- Keep the interface fast, clean, and mobile-friendly.
- Open each result directly without redirect issues.

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- DuckDuckGo HTML search endpoint for live result discovery

## Preview

The home screen includes a bold search hero, quick example chips, and a live results panel that updates as soon as you search.

## Project Structure

- [index.html](index.html) - page structure and content
- [styles.css](styles.css) - full visual design system
- [app.js](app.js) - client-side search and rendering logic
- [server.js](server.js) - Node server and search API

## Features

- Modern glass-style UI with strong typography and responsive layouts.
- Quick example chips for common website tasks.
- Live search results rendered as elegant cards.
- Direct outbound links to the actual websites.
- Clear loading, empty, and error states.

## Run Locally

```bash
npm install
npm start
```

Then open:

```bash
http://localhost:3000
```

## Deployment

This app can be deployed to any Node-capable host.

Recommended settings:

- Start command: `npm start`
- Port: `3000` or the platform-provided `PORT`

## Troubleshooting

- If search results look empty, the upstream search provider may be rate-limiting or changing its markup.
- If the app will not start, make sure Node.js is installed and you are running the command from the project folder.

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

## Future Ideas

- Add screenshots to the README.
- Add a deployment badge.
- Add a simple ranking explanation for the result order.

## License

No license has been added yet. Add one if you want this project to be shared or reused publicly.
