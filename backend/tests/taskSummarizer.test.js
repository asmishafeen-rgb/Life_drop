const test = require('node:test')
const assert = require('node:assert/strict')
const { summarizeTask } = require('../src/utils/taskSummarizer')

test('summarizes task text through the configured server-side provider', async () => {
  const previous = {
    key: process.env.AI_API_KEY,
    url: process.env.AI_API_URL,
    model: process.env.AI_MODEL,
  }
  process.env.AI_API_KEY = 'test-key'
  process.env.AI_API_URL = 'https://ai.example.test/v1/chat/completions'
  process.env.AI_MODEL = 'test-model'

  try {
    let requestUrl
    let requestOptions
    const summary = await summarizeTask(
      'Build a secure login page for administrators.',
      async (url, options) => {
        requestUrl = url
        requestOptions = options
        return {
          ok: true,
          json: async () => ({
            choices: [{ message: { content: 'Secure administrator login.' } }],
          }),
        }
      },
    )

    assert.equal(requestUrl, process.env.AI_API_URL)
    assert.equal(requestOptions.headers.Authorization, 'Bearer test-key')
    assert.equal(JSON.parse(requestOptions.body).model, 'test-model')
    assert.equal(summary, 'Secure administrator login.')
  } finally {
    if (previous.key === undefined) delete process.env.AI_API_KEY
    else process.env.AI_API_KEY = previous.key
    if (previous.url === undefined) delete process.env.AI_API_URL
    else process.env.AI_API_URL = previous.url
    if (previous.model === undefined) delete process.env.AI_MODEL
    else process.env.AI_MODEL = previous.model
  }
})

test('reports missing provider configuration as a service error', async () => {
  const previous = process.env.AI_API_KEY
  delete process.env.AI_API_KEY

  try {
    await assert.rejects(
      summarizeTask('Summarize this project task please.'),
      { statusCode: 503 },
    )
  } finally {
    if (previous !== undefined) process.env.AI_API_KEY = previous
  }
})

test('does not present a provider failure as a successful summary', async () => {
  const previous = process.env.AI_API_KEY
  process.env.AI_API_KEY = 'test-key'

  try {
    await assert.rejects(
      summarizeTask('Summarize this project task please.', async () => ({
        ok: false,
        status: 500,
      })),
      { statusCode: 502 },
    )
  } finally {
    if (previous === undefined) delete process.env.AI_API_KEY
    else process.env.AI_API_KEY = previous
  }
})
