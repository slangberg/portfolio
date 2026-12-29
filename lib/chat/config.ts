// Every tunable number and model name for the chatbot, in one place. The server, the
// browser and the indexing scripts all read from here, so they can't drift.
// An "embedding" is a list of numbers standing for the meaning of some text. Texts
// about similar things get similar numbers, which is how search works here.
// A "chunk" is one small piece of a source document, embedded and searched on its
// own.

/** Questions and chunks must be embedded by the same model. */
export const EMBEDDING_MODEL = 'amazon/titan-embed-text-v2'

/** About 450 tokens. */
export const MAX_CHUNK_CHARS = 1800

// The most chunks put into one prompt.
export const TOP_K = 6

/**
 * Chunks scoring below this are ignored. In trial searches off-topic questions
 * peaked near 0.13 and on-topic ones started near 0.20. Recheck with
 * `npm run chat:search` if the embedding model changes.
 */
export const MIN_SCORE = 0.17

// The model that writes the answers, as named by Vercel AI Gateway.
export const CHAT_MODEL = 'deepseek/deepseek-v4.1-flash-1214'

/** Hosts the gateway may use. Leaving out `token-pass` stops the allowance being used. */
export const CHAT_PROVIDERS = ['token-pass', 'baseten', 'modal']

// The limits below cap what one request can cost.
// The longest question accepted, in characters.
export const MAX_QUESTION_CHARS = 500
// Earlier answers sent back as history are cut to this length.
export const MAX_ANSWER_CHARS = 2000
// How many recent messages the model sees, counting both sides.
export const MAX_HISTORY = 6
// The longest answer the model may write. A token is about four characters.
export const MAX_OUTPUT_TOKENS = 600
