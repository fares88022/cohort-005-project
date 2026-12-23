# Giving the agent a browser

This is how you drive a page in the app, and ask it questions.

It uses [agent-browser](https://github.com/vercel-labs/agent-browser), a CLI
built for exactly this — one command per action, an answer on stdout.

## Once, per machine

```bash
npm install -g agent-browser
agent-browser install
```

The factory workflows run this before the agent starts.

## Asking your own question

Start the app with `npm run dev` first. The examples below use
`http://localhost:5173`, the dev server's default address — if `npm run dev`
printed a different one, use that.

A screenshot is pixels. To verify a fix you need a yes or a no, so read the
DOM:

```bash
agent-browser open http://localhost:5173/courses
agent-browser find placeholder "Search courses..." fill "typescript"
agent-browser find role button click --name "Search"

# Did the search reach the URL?
agent-browser get url

# How many course cards came back?
agent-browser get count 'a[href^="/courses/"]'

# What does the empty state say, if there is one?
agent-browser get text main

# Did anything break?
agent-browser errors
agent-browser console
```

The commands worth knowing: `open`, `click`, `fill`,
`find <role|text|label|placeholder> …`, `wait`, `get text|html|attr|count|url`,
`is visible|enabled|checked`, `eval`, `snapshot` (the accessibility tree, with
refs), `screenshot`, `console`, `errors`, `close`. `agent-browser --help` has
the rest.

**Ask the page, do not ask the person.** A change you have not looked at is a
change you are reporting on trust.

Screenshots are PR evidence: a before and an after for a change that shows in
the UI.

## Test users

`npm run db:seed` is deterministic, so these ids hold on every fresh seed.
Become one by posting to the route the DevUI panel uses, from inside the page
so the cookie sticks:

```bash
agent-browser open http://localhost:5173/
agent-browser eval "fetch('/api/switch-user', {method: 'POST', body: new URLSearchParams({userId: '25'})}).then(r => r.status)"
```

| Who                                           | `userId` | Where to look                                                                          |
| --------------------------------------------- | -------- | -------------------------------------------------------------------------------------- |
| Admin, Alex Rivera                            | 1        | `/admin/*`                                                                             |
| Instructor, Sarah Chen                        | 2        | teaches `introduction-to-typescript` and `design-systems-with-tailwind`                |
| Enrolled Student, Emma Wilson                 | 5        | `/courses/introduction-to-typescript/lessons/3` has quiz 1; lesson 8 has quiz 2        |
| Enrolled Student, Hana Kim                    | 25       | `/courses/design-systems-with-tailwind/lessons/40`, a full lesson, with the notes card |
| Student with no enrollments, Bossy McBossface | 10       | any lesson shows the locked view                                                       |

Every seeded user, course and lesson is in `scripts/seed.ts`.

## Two things that will bite you

**Hydration lags "networkidle".** The button is in the server HTML before
React attaches its `onClick`, so the first click can be a silent no-op. Poll
for the click's effect and click again, rather than waiting a fixed time.

**Vite re-optimizes on the first load.** On a fresh checkout, the first page
load discovers dependencies Vite has not pre-bundled, and pushes a full-page
reload a moment after the response has finished. Absorb it once against a
throwaway load before the real loop; otherwise it lands mid-interaction and
every click after it hits a page that is already navigating away.
