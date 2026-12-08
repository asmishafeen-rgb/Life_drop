import { useEffect, useRef, useState } from 'react'
import { Bot, MessageCircle, Send, X } from 'lucide-react'
import { api } from './api.js'

const quickPrompts = [
  'How do I find blood?',
  'How does hospital registration work?',
  'Is blood compatibility guaranteed?',
]

const initialMessage = {
  role: 'assistant',
  content: 'Hi, I’m the LIFE DROP assistant. How can I help you today?',
}

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([initialMessage])
  const [isLoading, setIsLoading] = useState(false)
  const messageEndRef = useRef(null)

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading, isOpen])

  async function sendMessage(text) {
    const trimmedText = text.trim()
    if (!trimmedText || isLoading) return

    const nextMessages = [...messages, { role: 'user', content: trimmedText }]
    setMessages(nextMessages)
    setMessage('')
    setIsLoading(true)

    try {
      const { data } = await api.post('/ai/chat', {
        message: trimmedText,
        history: nextMessages.slice(-12).filter((item) => item !== nextMessages[nextMessages.length - 1]),
      })
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: data.reply },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content:
            error.response?.data?.message ||
            'I could not connect right now. Please try again shortly.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {isOpen && (
        <section
          className="fixed bottom-24 right-4 z-[70] flex h-[min(570px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6"
          aria-label="LIFE DROP chatbot"
        >
          <header className="flex items-center justify-between bg-red-700 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-white/15">
                <Bot size={21} />
              </div>
              <div>
                <h2 className="text-sm font-bold">LIFE DROP Assistant</h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-red-100">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  Online
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
              aria-label="Close chat"
            >
              <X size={19} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto bg-slate-50 px-4 py-4">
            <div className="space-y-3">
              {messages.map((item, index) => (
                <div
                  key={`${item.role}-${index}`}
                  className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      item.role === 'user'
                        ? 'rounded-br-md bg-red-700 text-white'
                        : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {item.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3">
                    <span className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                    </span>
                  </div>
                </div>
              )}
              {messages.length === 1 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Suggested questions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="rounded-full border border-red-100 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:border-red-200 hover:bg-red-50"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div ref={messageEndRef} />
            </div>
          </div>

          <form
            className="flex gap-2 border-t border-slate-200 bg-white p-3"
            onSubmit={(event) => {
              event.preventDefault()
              sendMessage(message)
            }}
          >
            <label htmlFor="chat-message" className="sr-only">Your message</label>
            <input
              id="chat-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={1000}
              placeholder="Type a message..."
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            <button
              type="submit"
              disabled={!message.trim() || isLoading}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-700 text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="fixed bottom-5 right-4 z-[70] grid h-14 w-14 place-items-center rounded-full bg-red-700 text-white shadow-xl shadow-red-900/20 transition hover:-translate-y-0.5 hover:bg-red-800 sm:right-6"
        aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={25} />}
      </button>
    </>
  )
}

export default Chatbot
