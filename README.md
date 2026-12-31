# Kevin Liu · Software Developer

The site collects four projects across applied AI, backend engineering and web development. Each card opens its source repository. The project list, education, work history and contact links are plain HTML.

## Local development

Use Node.js 22 or later. Run `npm ci`, then `npm run dev`. Run `npm run lint`, `npm test` and `npm run build` before publishing the static `dist/` directory.

- `index.html` contains the content.
- `src/index.css` handles themes and responsive layout.
- `src/main.js` handles navigation, theme selection and copying the email address.
- `public/Kevin-Liu-Resume.pdf` is a public copy without phone, email or mail link.

This site uses Vite and locally served Inter under the [SIL Open Font License](public/Inter-LICENSE.txt).
