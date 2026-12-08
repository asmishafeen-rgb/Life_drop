const test = require('node:test')
const assert = require('node:assert/strict')
const { chatWithAssistant } = require('../src/utils/chatAssistant')

test('returns a safe local fallback when no AI provider is configured', async () => {
  const previous = process.env.AI_API_KEY
  delete process.env.AI_API_KEY

  try {
    const reply = await chatWithAssistant('How do I find blood?')
    assert.match(reply, /blood request/i)
  } finally {
    if (previous === undefined) delete process.env.AI_API_KEY
    else process.env.AI_API_KEY = previous
  }
})

test('sends chat history to the configured provider', async () => {
  const previous = {
    key: process.env.AI_API_KEY,
    url: process.env.AI_API_URL,
    model: process.env.AI_MODEL,
  }
  process.env.AI_API_KEY = 'test-key'
  process.env.AI_API_URL = 'https://ai.example.test/v1/chat/completions'
  process.env.AI_MODEL = 'test-model'

  try {
    const reply = await chatWithAssistant(
      'Can a hospital register?',
      [{ role: 'assistant', content: 'How can I help?' }],
      async (url, options) => {
        assert.equal(url, process.env.AI_API_URL)
        assert.equal(JSON.parse(options.body).model, 'test-model')
        assert.equal(JSON.parse(options.body).messages.at(-1).content, 'Can a hospital register?')
        return {
          ok: true,
          json: async () => ({
            choices: [{ message: { content: 'Yes, hospitals can register for review.' } }],
          }),
        }
      },
    )

    assert.equal(reply, 'Yes, hospitals can register for review.')
  } finally {
    if (previous.key === undefined) delete process.env.AI_API_KEY
    else process.env.AI_API_KEY = previous.key
    if (previous.url === undefined) delete process.env.AI_API_URL
    else process.env.AI_API_URL = previous.url
    if (previous.model === undefined) delete process.env.AI_MODEL
    else process.env.AI_MODEL = previous.model
  }
})
