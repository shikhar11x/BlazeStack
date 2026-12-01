# BlazeStack Technologies website

React, Vite, Three.js and Framer Motion. Install dependencies with `npm install`, start the local development server with `npm run dev`, and create a production build with `npm run build`.

## Project structure
- `src/App.jsx` contains the site sections, navigation, contact form and project preview dialog.
- `src/data/projects.js` contains project details, verified GitHub/demo/case-study URLs, and links to saved app screenshots. Saved captures render in a selectable gallery; projects without captures or a demo use a labeled product mockup.
- `src/main.jsx` mounts the React application and imports the global stylesheet.
- `css/style.css` contains the responsive visual system and motion styling.
- `index.html` is the Vite document shell and SEO metadata.

The hero and About section use React Three Fiber scenes. Project monitors embed deployed demos in iframes when they approach the viewport, or display saved app screenshots in a device gallery. Projects without either use a visual mockup. Some sites may restrict embedding; live demos have direct links as a fallback.

## Contact form setup
The form validates input but does not send anything unless a submission endpoint is configured. Set `VITE_FORM_ENDPOINT` in a local `.env` file to a trusted endpoint that accepts `multipart/form-data` and returns a successful HTTP status. Never put secret API keys in client-side environment variables. Without an endpoint, the form explicitly reports that the inquiry was not sent.

## Before launch
- Replace the informational text in `privacy.html` and `terms.html` with policies appropriate for the deployed site.
- Add `og:image`, `robots.txt` and `sitemap.xml` when a public domain is available.
