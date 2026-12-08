import { useEffect, useRef, useState } from 'react'
import { Activity, Bell, MessageCircle, Send, Wifi, WifiOff } from 'lucide-react'
import { io } from 'socket.io-client'
import { API_URL, api } from './api.js'

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || API_URL.replace(/\/api\/?$/, '')

function mergeItems(current, incoming, newestFirst, limit) {
  const unique = new Map()
  for (const item of [...current, ...incoming]) {
    unique.set(item._id, item)
  }
  return [...unique.values()]
    .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt))
    .slice(-limit)
    .sort((left, right) => (
      newestFirst
        ? new Date(right.createdAt) - new Date(left.createdAt)
        : new Date(left.createdAt) - new Date(right.createdAt)
    ))
}

function formatTime(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function AdminWorkspace({ admin, accessToken }) {
  const [activity, setActivity] = useState([])
  const [messages, setMessages] = useState([])
  const [activePanel, setActivePanel] = useState('activity')
  const [unreadCount, setUnreadCount] = useState(0)
  const [messageText, setMessageText] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const messageListRef = useRef(null)
  const socketRef = useRef(null)
  const activePanelRef = useRef('activity')

  useEffect(() => {
    if (!accessToken) return undefined

    let active = true
    const socket = io(SOCKET_URL, {
      auth: { accessToken },
      withCredentials: true,
    })
    socketRef.current = socket

    Promise.all([
      api.get('/workspace/activity'),
      api.get('/workspace/messages'),
    ])
      .then(([activityResponse, messageResponse]) => {
        if (!active) return
        setActivity((current) => mergeItems(
          current,
          activityResponse.data.activity,
          true,
          50,
        ))
        setMessages((current) => mergeItems(
          current,
          messageResponse.data.messages,
          false,
          100,
        ))
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(
            error.response?.data?.message || 'Unable to load workspace updates.',
          )
        }
      })

    socket.on('connect', () => {
      setIsConnected(true)
      setErrorMessage('')
    })
    socket.on('disconnect', () => setIsConnected(false))
    socket.on('connect_error', () => {
      setIsConnected(false)
      setErrorMessage('Live workspace connection failed. Reconnecting…')
    })
    socket.on('workspace:activity', (item) => {
      setActivity((current) => mergeItems(current, [item], true, 50))
    })
    socket.on('workspace:message', (message) => {
      setMessages((current) => mergeItems(current, [message], false, 100))
      if (message.senderId !== admin.id && activePanelRef.current !== 'chat') {
        setUnreadCount((current) => current + 1)
      }
    })

    return () => {
      active = false
      socket.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }
  }, [accessToken, admin.id])

  useEffect(() => {
    const list = messageListRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages, activePanel])

  function showPanel(panel) {
    activePanelRef.current = panel
    setActivePanel(panel)
    if (panel === 'chat') setUnreadCount(0)
  }

  function sendMessage(event) {
    event.preventDefault()
    const message = messageText.trim()
    const socket = socketRef.current
    if (!message || !socket?.connected || isSending) return

    setIsSending(true)
    setErrorMessage('')
    socket.emit('workspace:message:send', { message }, (response) => {
      setIsSending(false)
      if (!response?.success) {
        setErrorMessage(response?.message || 'Unable to send your message.')
        return
      }
      setMessageText('')
    })
  }

  return (
    <section id="workspace-activity" className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Admin workspace</h2>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${isConnected ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
              {isConnected ? <Wifi size={13} /> : <WifiOff size={13} />}
              {isConnected ? 'Live' : 'Connecting'}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">Shared administrator activity and team notifications.</p>
        </div>
        <div className="flex gap-2" role="tablist" aria-label="Workspace panels">
          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'activity'}
            onClick={() => showPanel('activity')}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${activePanel === 'activity' ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Activity size={16} />
            Activity
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'chat'}
            onClick={() => showPanel('chat')}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${activePanel === 'chat' ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            {unreadCount ? <Bell size={16} /> : <MessageCircle size={16} />}
            Team chat
            {unreadCount > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-red-700 px-1.5 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">{errorMessage}</p>
      )}

      {activePanel === 'activity' ? (
        <div className="mt-5 max-h-96 space-y-3 overflow-y-auto" aria-live="polite">
          {activity.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">Workspace activity will appear here as administrators review hospital applications.</p>
          ) : activity.map((item) => (
            <article key={item._id} className="flex gap-3 rounded-xl bg-slate-50 p-4">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-50 text-red-700">
                <Activity size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800">{item.description}</p>
                <p className="mt-1 text-xs text-slate-500">{item.actorName} · {formatTime(item.createdAt)}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5">
          <div ref={messageListRef} className="flex h-80 flex-col gap-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4" aria-live="polite" aria-label="Administrator chat messages">
            {messages.length === 0 ? (
              <p className="m-auto text-sm text-slate-500">No team messages yet. Start the conversation.</p>
            ) : messages.map((message) => {
              const isOwnMessage = message.senderId === admin.id
              return (
                <article key={message._id} className={`max-w-[85%] rounded-xl px-4 py-3 ${isOwnMessage ? 'ml-auto bg-red-700 text-white' : 'bg-white text-slate-800 shadow-sm'}`}>
                  <p className={`mb-1 text-xs font-semibold ${isOwnMessage ? 'text-red-100' : 'text-red-700'}`}>
                    {isOwnMessage ? 'You' : message.senderName}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm">{message.message}</p>
                  <time className={`mt-2 block text-[11px] ${isOwnMessage ? 'text-red-100' : 'text-slate-400'}`} dateTime={message.createdAt}>
                    {formatTime(message.createdAt)}
                  </time>
                </article>
              )
            })}
          </div>
          <form onSubmit={sendMessage} className="mt-3 flex gap-2">
            <label htmlFor="workspace-message" className="sr-only">Message your admin team</label>
            <input
              id="workspace-message"
              value={messageText}
              onChange={(event) => setMessageText(event.target.value)}
              maxLength={1000}
              placeholder="Message your admin team…"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600"
            />
            <button type="submit" disabled={!isConnected || isSending || !messageText.trim()} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Send size={16} />
              Send
            </button>
          </form>
        </div>
      )}
    </section>
  )
}

export default AdminWorkspace
