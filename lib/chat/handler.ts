// Answers one chat request. The steps, in order:
// 1. Validate the body.
// 2. Search the index for chunks related to the question.
// 3. If nothing is related (and it isn't a greeting), refuse without calling the
// chat model.
// 4. Otherwise ask the model, with the facts in its prompt, and stream the reply to
// the browser as it is written.

import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type LanguageModel,
  type UIMessage,
} from 'ai'

import { CHAT_MODEL, CHAT_PROVIDERS, MAX_OUTPUT_TOKENS } from './config'
import { buildProfile } from './profile'
import { buildInstructions, isFollowUp, isGreeting, REFUSAL } from './prompt'
import { retrieve, searchQuery } from './retrieve'
import { parseMessages } from './schema'
import type { ChatIndex } from './types'

// What the handler needs from outside. Tests pass a fake model and search.
export type ChatDependencies = {
  index: ChatIndex
  model?: LanguageModel
  search?: typeof retrieve
}

// Joins the text parts of a message into one string.
const textOf = (message: UIMessage) =>
  message.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')

// Sends the fixed refusal in the same streaming format a model reply uses, so the
// browser needs no special case. No chat model is called.
function refusal() {
  return createUIMessageStreamResponse({
    stream: createUIMessageStream({
      execute: ({ writer }) => {
        // A streamed message is a start, one or more pieces of text, then an end.
        // The id ties them together.
        writer.write({ type: 'text-start', id: 'refusal' })
        writer.write({ type: 'text-delta', id: 'refusal', delta: REFUSAL })
        writer.write({ type: 'text-end', id: 'refusal' })
      },
    }),
  })
}

// `request` comes from the route. The second argument has defaults for the real
// model and search.
export async function handleChat(
  request: Request,
  { index, model = CHAT_MODEL, search = retrieve }: ChatDependencies
) {
  // A body that isn't JSON becomes null, which fails validation.
  const messages = parseMessages(await request.json().catch(() => null))
  if (!messages) return Response.json({ error: 'bad_request' }, { status: 400 })

  // The visitor's side of the conversation. The last one is being asked now.
  const questions = messages.filter((m) => m.role === 'user').map(textOf)
  const question = questions[questions.length - 1]
  // Earlier questions join the search only for a follow-up, so an off-topic
  // question can't ride in on an on-topic one.
  const query = isFollowUp(question) ? searchQuery(questions) : question

  // Searching calls the embedding model, which can fail. Say so with a 503 rather
  // than answering without facts.
  let matches
  try {
    matches = await search(query, index)
  } catch (error) {
    console.error('[chat] search failed:', error)
    return Response.json({ error: 'unavailable' }, { status: 503 })
  }
  // Off topic. Greetings match no chunk but should still be answered.
  if (matches.length === 0 && !isGreeting(question)) return refusal()

  // Starts the model. This returns at once; text arrives over time.
  const result = streamText({
    model,
    // The system prompt, then the conversation so far.
    instructions: buildInstructions(buildProfile(), matches),
    messages: await convertToModelMessages(messages),
    // Caps the cost of an answer.
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    // Low values keep answers factual and consistent.
    temperature: 0.2,
    // If the visitor presses Stop or leaves, stop generating (and paying).
    abortSignal: request.signal,
    // `only` limits which hosts may run the model. Thinking is turned off: these are
    // simple lookups, and reasoning would add delay and cost.
    providerOptions: {
      gateway: { only: CHAT_PROVIDERS },
      deepseek: { thinking: { type: 'disabled' } },
    },
    // The response has already started by now, so just log the failure.
    onError: ({ error }) => console.error('[chat] model failed:', error),
  })

  // Convert the model's stream into the format useChat reads in the browser. The
  // model's reasoning is never sent.
  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, sendReasoning: false }),
  })
}
