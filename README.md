# Compassionate Love of Calvary Ministries: Frontend

The website for Compassionate Love of Calvary Ministries, built with React, Vite and React Router. It has public ministry pages and a protected admin area for editing content.

## Requirements

- Node.js (a current LTS version)
- npm

## Run locally

Run these in the folder that contains `package.json`:

```bash
npm install
npm run dev
```

Open http://localhost:5173/ If that port is busy, Vite uses the next free one and shows the address in the terminal.

## Backend API

The site uses `https://api.loveofcalvary.org/api` by default. To use a different backend, create a `.env.local` file:

```

```

Restart the dev server after changing it.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build in `dist` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with Oxlint |

## Tech stack

React 19, React Router 7, Vite 8, Lucide icons, plain CSS and Oxlint. The backend is a separate service and is not part of this repository.

## Features

| Page | URL |
| --- | --- |
| Home | `/` |
| About | `/about` |
| Ministries | `/ministries` |
| Bible | `/bible` |
| Study | `/study` |
| Youth | `/youth` |
| Devotional | `/devotional` |
| Sermons | `/sermons` |
| Events | `/events` |
| Blog | `/blog` and `/blog/:slug` |
| Media | `/media` |
| Contact | `/contact` |

The site also supports donations (UPI, bank transfer and Razorpay), prayer requests, contact messages, newsletter signup, page SEO content and a chat widget.

## Admin area

Log in at `/adminLogin`. The dashboard is at `/admin`, and you need an account on the backend.

| Editor | URL |
| --- | --- |
| Home | `/admin/home` |
| About | `/admin/about` |
| Bible | `/admin/bible` |
| Study | `/admin/study` |
| Devotional | `/admin/devotional` |
| Sermons | `/admin/sermons` |
| Ministries | `/admin/ministries` |
| Page SEO | `/admin/seo` |
| SEO blogs | `/admin/seo-blogs` |
| Images | `/admin/images` |
| Videos | `/admin/videos` |

## API

All requests are in `src/services/api.js`. The main groups are:

- **Content:** `/home/`, `/about/`, `/bible/`, `/studies/`, `/devotionals/`, `/sermons/`, `/ministries/`, `/blogs/`, `/events/`, `/media/`
- **Forms:** `/contact/`, `/prayer-requests/`, `/newsletter/subscribe/`
- **Payments:** `/payments/`
- **Login and admin:** `/auth/` and `/admin/`

## Youth page

The Youth page is at `/youth`. It shows studies with the topic **Youth**, followed by the starter lessons.

- To add a lesson, go to the Study Editor in admin and choose the topic **Youth**. The backend must accept this topic.
- To edit the starter lessons, change `src/utils/youthLessons.js`.

## Project structure

```
src/
  components/   Shared UI
  context/      Site content shared across pages
  pages/        Public and admin pages
  routes/       URLs and menu items
  services/     API calls
  styles/       CSS
  utils/        Helpers and starter data
```

## Troubleshooting

- **`Could not read package.json`:** you are in the wrong folder. `cd` into the one that contains `package.json`.
- **Port already in use:** stop the other dev server with `Ctrl + C`.
- **Content does not load:** check the backend address and look for errors in the browser console.

## Deployment

`vercel.json` sends all paths to `index.html`, so page links work on Vercel. Set `VITE_API_URL` in the hosting settings if you use a different backend.

## Chatbot

The chat widget is loaded in `index.html` from a separate service at `calvary-chatbot.onrender.com`.
