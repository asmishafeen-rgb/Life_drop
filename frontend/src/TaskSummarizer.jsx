import { useState } from 'react'
import { FileText, Sparkles } from 'lucide-react'
import { api } from './api.js'

function TaskSummarizer() {
  const [taskText, setTaskText] = useState('')
  const [summary, setSummary] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSummary('')
    setErrorMessage('')
    setIsLoading(true)

    try {
      const { data } = await api.post('/ai/tasks/summarize', { text: taskText })
      setSummary(data.summary)
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Unable to summarize this task.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700">
          <Sparkles size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold">AI task summarizer</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Turn a long project task into a concise summary and action points.
          </p>
        </div>
      </div>

      <form className="mt-6" onSubmit={handleSubmit}>
        <label htmlFor="task-text" className="mb-2 block text-sm font-semibold text-slate-700">
          Task description
        </label>
        <textarea
          id="task-text"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          value={taskText}
          onChange={(event) => setTaskText(event.target.value)}
          placeholder="Paste a project task to summarize (do not include medical or other sensitive information)."
          className="w-full resize-y rounded-xl border border-slate-300 p-4 text-sm leading-6 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
        />
        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            Sent to the AI provider configured by the server. Avoid sensitive data.
            <span className="ml-2">{taskText.length}/5000</span>
          </p>
          <button
            type="submit"
            disabled={isLoading || taskText.trim().length < 10}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileText size={16} />
            {isLoading ? 'Summarizing…' : 'Summarize task'}
          </button>
        </div>
      </form>

      {errorMessage && (
        <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
      {summary && (
        <div className="mt-6 rounded-xl border border-red-100 bg-red-50/50 p-5">
          <h3 className="font-semibold text-slate-900">Summary</h3>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {summary}
          </p>
        </div>
      )}
    </section>
  )
}

export default TaskSummarizer
