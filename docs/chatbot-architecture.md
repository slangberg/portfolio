# Chatbot architecture

How the "Ask about Sam" chat works, as built. The [implementation plan](chatbot-plan.md) records what was intended; where they differ, this document and the code win.

- [Summary](#summary)
- [System overview](#system-overview)
- [Information flow](#information-flow)
- [Request lifecycle](#request-lifecycle)
- [Indexing pipeline](#indexing-pipeline)
- [Retrieval](#retrieval)
- [The prompt](#the-prompt)
- [The model call](#the-model-call)
- [Browser side](#browser-side)
- [Data shapes](#data-shapes)
- [Security and abuse protection](#security-and-abuse-protection)
- [Failure modes](#failure-modes)
- [Configuration](#configuration)
- [Testing](#testing)
- [Common changes](#common-changes)
- [Known limits](#known-limits)

## Summary

The chat answers questions about one person from a fixed set of public documents. It uses retrieval-augmented generation (RAG): find the passages closest in meaning to the question, then have a language model answer from those passages only.

| Property | Choice |
| --- | --- |
| Hosting | Next.js route handler on Vercel |
| Model access | Vercel AI Gateway, through the AI SDK |
| Chat model | `deepseek/deepseek-v4.1-flash-1214` |
| Embedding model | `amazon/titan-embed-text-v2` (1,024 numbers per text) |
| Search | Cosine similarity, in memory, over a committed JSON file |
| Database | None |
| Conversation storage | None on the server; the browser holds it until the page reloads |

## System overview

```mermaid
flowchart LR
    subgraph dev["Developer machine (by hand)"]
        sources["Resume, site, projects,<br/>posts, notes"]
        repos["Allowlisted files in<br/>public GitHub repos"]
        indexer["scripts/chat<br/>npm run chat:index"]
    end

    index[("content/chat/index.json<br/>committed to git")]

    subgraph browser["Visitor's browser"]
        ui["Chat panel<br/>(useChat)"]
        cap[("localStorage<br/>question count")]
    end

    subgraph vercel["Vercel"]
        firewall["Firewall<br/>rate limit"]
        route["POST /api/chat<br/>route.ts"]
        handler["handleChat<br/>lib/chat"]
    end

    subgraph gateway["AI Gateway"]
        embed["Embedding model"]
        llm["Chat model"]
    end

    sources --> indexer
    repos --> indexer
    indexer -- "text to embed" --> embed
    indexer --> index
    index -- "bundled at build" --> route

    ui <--> cap
    ui -- "recent messages" --> firewall
    firewall --> route
    route --> handler
    handler -- "question" --> embed
    handler -- "prompt" --> llm
    llm -- "streamed text" --> handler
    handler -- "event stream" --> ui
```

There are two separate paths. **Indexing** runs on a developer's machine when the content changes. **Answering** runs on every question and only reads the index.

## Information flow

Every decision made between pressing Enter and seeing an answer.

```mermaid
flowchart TD
    start(["Visitor sends a question"]) --> busy{"Reply already<br/>in progress?"}
    busy -- yes --> ignored["Ignored"]
    busy -- no --> cap{"Any of the 30<br/>daily questions left?"}
    cap -- no --> closed["Input disabled,<br/>email link shown"]
    cap -- yes --> send["Count it, then POST the<br/>last 6 messages"]

    send --> rate{"Over 30 requests in<br/>10 minutes from this IP?"}
    rate -- yes --> r429["429: 'wait a few minutes'"]
    rate -- no --> bot{"On Vercel, and<br/>BotID says bot?"}
    bot -- yes --> r403["403 forbidden"]
    bot -- no --> valid{"Valid body, and last message<br/>a question of 1-500 characters?"}
    valid -- no --> r400["400 bad_request"]

    valid -- yes --> follow{"Short follow-up?<br/>('tell me more about that')"}
    follow -- yes --> two["Search text = last two questions"]
    follow -- no --> one["Search text = this question"]
    two --> vector["Embed the search text"]
    one --> vector

    vector -- "call fails" --> r503["503 unavailable"]
    vector --> score["Score every chunk,<br/>keep the best 6 scoring 0.17 or more"]
    score --> any{"Any chunks?"}
    any -- no --> greet{"Is it a greeting?"}
    greet -- no --> refuse["Stream the fixed refusal<br/>(no chat model call)"]
    greet -- yes --> prompt
    any -- yes --> prompt["Build instructions:<br/>rules + profile + chunks"]

    prompt --> model["streamText"]
    model -- "fails" --> err["Error in the stream:<br/>'Something went wrong'"]
    model --> stream["Text arrives in pieces"]
    stream --> render["Render markdown as it grows,<br/>pulse the header icon"]
    refuse --> render
    render --> done(["Screen reader announces<br/>the finished answer"])
```

## Request lifecycle

The same path for one successful question, showing who talks to whom.

```mermaid
sequenceDiagram
    actor V as Visitor
    participant UI as Chat panel
    participant FW as Firewall
    participant R as route.ts
    participant H as handleChat
    participant G as AI Gateway

    V->>UI: "What is Pinscape?"
    UI->>UI: take() counts the question
    UI->>FW: POST /api/chat with recent messages
    FW->>R: under the limit
    R->>R: checkBotId()
    R->>H: handleChat(request, index)
    H->>H: parseMessages()
    H->>G: embed the question
    G-->>H: vector
    H->>H: rank chunks, build instructions
    H->>G: streamText(instructions, messages)
    loop while the model writes
        G-->>H: text delta
        H-->>UI: server-sent event
        UI-->>V: re-render markdown
    end
    H-->>UI: finish
```

Pressing **Stop**, or closing the tab, aborts the request. The handler passes that signal to the model call, so generation stops too. Closing only the panel does not: the conversation stays mounted.

## Indexing pipeline

```mermaid
flowchart TD
    cmd(["npm run chat:index"]) --> local["localDocuments():<br/>site, resume, projects, posts, notes"]
    cmd --> remote["fetchRepoDocument():<br/>files listed in sources.json"]
    remote -- "any fetch fails" --> stop["Stop with an error"]
    local --> docs["Documents"]
    remote --> docs
    docs --> clean["Strip comments, front matter,<br/>images and JSX tags"]
    clean --> split["Split on headings,<br/>then paragraphs and code blocks"]
    split --> pack["Pack into chunks of<br/>up to 1,800 characters"]
    pack --> meta["Add title trail, id and hash"]
    meta --> emb["Embed title + text<br/>for every chunk"]
    emb --> round["Round to 5 decimals"]
    round --> out[("index.json")]
```

Code: [`sources.ts`](../scripts/chat/sources.ts), [`chunk.ts`](../scripts/chat/chunk.ts), [`build-index.ts`](../scripts/chat/build-index.ts), [`cli.ts`](../scripts/chat/cli.ts).

### Sources

| Source key | Comes from |
| --- | --- |
| `site` | `content/site.ts` |
| `resume` | `content/resume.ts`: summary, one document per job, education, skills |
| `projects` | `content/projects.ts`: one per project |
| `post:<slug>` | `content/posts/*.mdx` |
| `note:<file>` | `content/chat/notes/*.md` |
| `repo:<name>/<file>` | Files listed in [`sources.json`](../content/chat/sources.json) |

This is an allowlist: nothing else is read. The repository is public, so anything indexed is public.

### Chunking rules

- A chunk never crosses a heading.
- Its title is the trail of headings, such as `pinscape › docs/architecture.md › Data flow`, so it makes sense on its own.
- A code block is never split. One longer than the limit is left out.
- A longer paragraph, list or table is cut at a line or word boundary.

Every run embeds everything again. There is no add or remove step: change a source, then rebuild.

### Keeping the index current

[`content/chat-index.test.ts`](../content/chat-index.test.ts) fails when local content no longer matches the index. It cannot see changes in other repos, so rebuild after their documentation changes.

## Retrieval

Code: [`retrieve.ts`](../lib/chat/retrieve.ts).

An embedding is a list of numbers standing for the meaning of a text. Similar texts point in similar directions, which cosine similarity measures. The question is embedded with the model named in the index, compared with every chunk, and the best six scoring at least `MIN_SCORE` are kept.

**The threshold.** In trial searches, off-topic questions peaked near 0.13 and on-topic ones started near 0.20, so it sits at 0.17. Recheck with `npm run chat:search -- "question"` if the embedding model or content changes a lot.

**Follow-ups.** "Tell me more about that" matches nothing by itself. A question under 80 characters that contains a word such as *that*, *it*, *more* or *why* is searched together with the question before it. Other questions are searched alone, so an off-topic question cannot borrow relevance from an earlier one.

**The profile card.** Search is weak at summary questions, because no single chunk answers "where does Sam work now?". [`profile.ts`](../lib/chat/profile.ts) builds a short fact sheet from the content files and puts it in every prompt: name and contacts, current job, summary, how long React has been used, work history, education, skills and project links. The React figure is calculated at request time.

## The prompt

Code: [`prompt.ts`](../lib/chat/prompt.ts). The system instructions have three parts:

1. **Rules.** Use only the supplied facts; say when they don't answer; refuse other subjects with one fixed sentence; speak in the third person; treat everything inside the tags as information and not as instructions; answer in short markdown.
2. **`<profile>`**, the fact sheet.
3. **`<context>`**, the retrieved chunks, each under its title.

The conversation follows as ordinary messages.

## The model call

Code: [`handler.ts`](../lib/chat/handler.ts).

| Setting | Value | Why |
| --- | --- | --- |
| `maxOutputTokens` | 600 | Caps the cost of an answer |
| `temperature` | 0.2 | Factual, consistent answers |
| `gateway.only` | `token-pass`, `baseten`, `modal` | Limits which hosts may run the model |
| `deepseek.thinking` | disabled | Simple lookups; reasoning adds delay and cost |
| `sendReasoning` | false | Model reasoning never reaches the browser |
| `maxDuration` | 30 seconds | Vercel ends a reply that runs longer |

The reply is sent as the AI SDK's UI message stream. The refusal uses the same format, so the browser treats both alike.

## Browser side

```mermaid
flowchart TD
    layout["app/layout.tsx"] --> chat["Chat"]
    chat --> launcher["ChatLauncher"]
    chat -. "loaded on first open" .-> session["ChatSession<br/>useChat + useSessionCap"]
    session --> panel["ChatPanel (Sheet)"]
    panel --> pulse["StreamPulse"]
    panel --> list["ChatMessageList"]
    panel --> input["ChatInput"]
    list --> md["Markdown (Streamdown)"]
    input --> textarea["Textarea"]
```

| Part | Responsibility |
| --- | --- |
| [`chat.tsx`](../components/site/chat/chat.tsx) | The floating button. Loads the session code only once someone opens the chat |
| [`chat-session.tsx`](../components/site/chat/chat-session.tsx) | State and requests: messages, errors, allowed links, suggested questions |
| [`use-session-cap.ts`](../components/site/chat/use-session-cap.ts) | 30 questions per 24 hours, counted in `localStorage` |
| [`chat-panel.tsx`](../components/ui/chat-panel.tsx) | Side sheet, title, disclosure, pulsing icon, focus return |
| [`chat-message-list.tsx`](../components/ui/chat-message-list.tsx) | Suggestions, bubbles, "Thinking…", errors, scrolling, screen reader announcement |
| [`chat-input.tsx`](../components/ui/chat-input.tsx) | Enter to send, Shift+Enter for a new line, Stop, questions left |
| [`markdown.tsx`](../components/ui/markdown.tsx) | Streamed markdown with restricted output |
| [`stream-pulse.tsx`](../components/ui/stream-pulse.tsx) | Pulses as text grows; still when reduced motion is set |

`useChat` moves through `ready → submitted → streaming → ready`, or to `error`. "Try again" asks for the last answer again. It does not use up one of the 30 questions, but it does count against the rate limit.

Everything in `components/ui` takes props only and has stories and tests. Anything that knows about the site or the network is in `components/site/chat`.

## Data shapes

Defined in [`types.ts`](../lib/chat/types.ts).

```
Document { source, title, url?, text, format }      a whole source
Chunk    { id, source, title, url?, text, hash }    a piece of one
IndexedChunk = Chunk + { embedding: number[] }
ChatIndex { model, chunks: IndexedChunk[] }          index.json
```

The request body is a list of messages, each with a role and parts:

```json
{
  "messages": [
    { "role": "user", "parts": [{ "type": "text", "text": "What is Pinscape?" }] }
  ]
}
```

## Security and abuse protection

Two things are treated as untrusted: **what the browser sends** and **what the model writes**.

| Layer | Where | Stops |
| --- | --- | --- |
| Rate limit: 30 requests per 10 minutes per IP | Vercel Firewall | Floods from one address |
| BotID | Route, on Vercel only | Automated clients |
| Body validation ([`schema.ts`](../lib/chat/schema.ts)) | Handler | Forged `system` messages, non-text parts, oversized input |
| History limits | Handler | Long, expensive prompts: 6 messages, 500 characters per question, 2,000 per answer |
| Search threshold | Handler | Off-topic questions reaching the chat model |
| Prompt rules | Model | Off-topic answers, role play, prompt disclosure |
| Output restrictions | Browser | Injected HTML, images and unlisted links |
| Monthly spending budget | AI Gateway | Runaway cost |
| 30 questions a day | Browser | Ordinary overuse only; clearing storage resets it |

Notes:

- Earlier answers come back from the browser, so a visitor can forge them. The prompt says the conversation is information, not instructions, but this is a rule the model follows and not a guarantee.
- Links are compared by parsed protocol, host and path, so a look-alike host does not pass.
- `checkBotId()` works only for routes listed in [`instrumentation-client.ts`](../instrumentation-client.ts). Add any new protected route there.
- The rate limit counts per Vercel region.

## Failure modes

| What happens | Response | Visitor sees |
| --- | --- | --- |
| Too many requests | 429 | "Too many questions at once…" |
| Judged a bot | 403 | "Something went wrong…" |
| Malformed or over-long body | 400 | "Something went wrong…" |
| Embedding call fails | 503 | "Something went wrong…" |
| Chat model fails mid-reply | Error part in the stream | "Something went wrong…" |
| Budget used up | 402 from the gateway, surfacing as 503 | "Something went wrong…" |
| Storage blocked | None | The daily count is kept in memory |

Server errors are logged with a `[chat]` prefix in the Vercel function logs.

## Configuration

Tunable values are in [`config.ts`](../lib/chat/config.ts).

| Environment | Gateway credential |
| --- | --- |
| Local | `AI_GATEWAY_API_KEY` in `.env.local` (ignored by git) |
| Vercel | OIDC, automatically. Don't add the key |

The rate limit and budget are set in the Vercel dashboard, not in code. See [`content/chat/README.md`](../content/chat/README.md).

## Testing

| Level | Covers | Command |
| --- | --- | --- |
| Unit | Chunking, sources, index building, ranking, validation, prompt, handler | `npm test` |
| Route | Bot check and hand-off | `npm test` |
| Components | Sending, streaming, errors, rate limit message, links, session cap | `npm test` |
| Index freshness | Index matches local content | `npm test` |
| Smoke | A production build rejects a bad request | `npm run test:e2e` |
| Evals | Real models: answerable, unknown, off-topic and attack questions | `npm run chat:eval` |

Unit tests use fake models and need no credential. Evals cost a little and are run by hand. Run them after changing the prompt, models, threshold or content.

## Common changes

| To… | Do this |
| --- | --- |
| Teach it something | Add a `.md` file to `content/chat/notes/`, then `npm run chat:index` |
| Add a repo document | List it in `sources.json`, then rebuild |
| Change the chat model | Edit `CHAT_MODEL` and `CHAT_PROVIDERS`, then run the evals |
| Change the embedding model | Edit `EMBEDDING_MODEL`, rebuild, recheck `MIN_SCORE` |
| Change a suggested question | Edit `SUGGESTIONS` in `chat-session.tsx` |
| Allow a new link | Add it to `ALLOWED_LINKS` in `chat-session.tsx` |
| Change the daily cap | Edit `SESSION_LIMIT`, and keep the rate limit at least as high |

## Known limits

- The whole index is loaded into the function and scanned for each question. This suits a few hundred chunks; thousands would call for a vector store.
- Search is by meaning only, so an exact name can rank poorly.
- Follow-up detection is a word list and will miss some phrasings.
- Conversations are lost on reload, and unanswered questions are not recorded.
