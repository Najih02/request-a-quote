# Request a quote

Post a request with a title, category, budget in AED and city, then see how many quotes each one has.

**Live:** [request-a-quote-six.vercel.app](https://request-a-quote-six.vercel.app)
([API](https://request-a-quote-api-phi.vercel.app/api/requests))

| Part | Built with |
| --- | --- |
| Page | Next.js, React, TypeScript (`apps/web`) |
| API | Node.js, Express (`apps/api`) |
| Database | PostgreSQL with Prisma (`apps/api/prisma`) |
| Validation | Zod, one set of rules shared by the page and the API (`packages/shared`) |

## Run it

You need Node.js 22.18 or newer. PostgreSQL does not have to be installed: a local copy comes with the packages.

```
npm install
npm run dev
```

Open http://localhost:3000. The first start creates the database, applies the migration and adds sample requests.
Data is kept in `.data/`. To use your own PostgreSQL server, copy `.env.example` to `.env` and set the URLs.

## Test it

```
npm test
```

Three tests run against real PostgreSQL, in a separate database:

1. Adding a request, then listing it with its number of quotes
2. Filtering by category, and rejecting an unknown category
3. A clear message for each wrong field, with nothing saved

`npm run typecheck` checks types and `npm run build` makes production builds of the API and the page.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/requests` | All requests, newest first, each with `quoteCount` |
| GET | `/api/requests?category=Cleaning` | Requests in one category |
| POST | `/api/requests` | Adds a request: `{ "title", "category", "budget", "city" }` |

Errors look like this:

```json
{ "error": { "message": "Please check the highlighted fields.", "fields": { "budget": "Enter a budget in AED." } } }
```

Quotes are stored in their own table and counted per request. The brief has no way to submit a quote,
so the only quotes are the ones in the sample data.

## Deploy it

The database runs on Neon. The page and the API are two Vercel projects made from this one repository.

1. **Neon:** create a project in Singapore (`aws-ap-southeast-1`), the region the app is set to run in. Under Connect, copy two connection strings:
   pooled (the host contains `-pooler`) and direct (connection pooling switched off).
2. **API on Vercel:** import the repository, set Root Directory to `apps/api`, and add these variables for Production:
   - `DATABASE_URL`: the pooled string
   - `DATABASE_URL_UNPOOLED`: the direct string

   Each production deploy applies migrations, and adds the sample requests if the database is empty.
   Check that `https://<api-address>/api/requests` shows JSON.
3. **Page on Vercel:** import the same repository again, set Root Directory to `apps/web`, and add
   `API_URL` with the API's address, such as `https://my-api.vercel.app`.

Never commit connection strings. `.env` files are ignored by git.

## Use of AI

Claude Code was used to write most of the code, the tests and this README, and to research deployment.
