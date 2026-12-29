# What the chatbot knows

The bot answers from `index.json`, which is generated from:

- `content/resume.ts`, `content/site.ts`, `content/projects.ts` and the blog posts
- every `.md` file in `notes/`
- the repo files listed in `sources.json`

**This repo is public.** Notes and the index can be read on GitHub, and the bot
will repeat them to visitors. Leave out phone numbers, addresses and private
details about other people.

## Changing what it knows

- **Add a note:** put a `.md` file in `notes/`.
- **Add a repo file:** list it in `sources.json`.
- **Remove either:** delete the file or the list entry.

Then run `npm run chat:index`. It embeds everything again, which costs well under
a cent.

## Commands

Embedding needs `AI_GATEWAY_API_KEY` in `.env.local`.

| Command | What it does |
| --- | --- |
| `npm run chat:index` | Rebuilds the index |
| `npm run chat:list` | Shows each source, its chunk count and what isn't indexed |
| `npm run chat:search -- "question"` | Shows the best matches and their scores |
| `npm run chat:eval` | Asks the real models test questions and checks the answers |

Don't edit `index.json` by hand. Commit it after it changes.

## Protecting `/api/chat`

BotID is in the code (`instrumentation-client.ts` and the route). These two are
set in the Vercel dashboard:

1. **Rate limit:** project → Firewall → Configure → New Rule. If *Request Path*
   equals `/api/chat`, then *Rate Limit*: fixed window, 600 seconds, 30 requests,
   keyed by IP, action 429. Save, then Review Changes → Publish.
2. **Budget:** in AI Gateway, set a monthly budget for this project and leave
   auto top-up off.

Don't set `AI_GATEWAY_API_KEY` on Vercel. Deployments authenticate with OIDC,
which is what a project budget counts.
