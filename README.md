# Apna College course library

A focused learning portal for exploring the Apna College course catalog, lessons, and notes. The catalog is loaded from `public/data/batches.json`, while each course's lesson data lives in `public/data/batch/`.

## Local development

Install [Node.js](https://nodejs.org/) and npm, then run these commands from the project directory:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To create a production build, run `npm run build`.

## Project structure

- `src/components/site/` — course library, course detail, navigation, and player UI
- `src/routes/` — home and course routes
- `src/lib/` — course catalog fetching and data types
- `public/data/` — course catalog and lesson data

Course media and notes are provided by their respective content owners.
