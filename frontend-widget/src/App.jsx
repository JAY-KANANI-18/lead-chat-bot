import React, { useEffect, useMemo, useRef, useState } from 'react'

function uid() {
  return 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export default function App({ config }) {
  const primary = config.primaryColor || '#2563eb'
  const sessionKey = 'ai_chatbot_session_id'
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [messages, setMessages] = useState(() => [
    { role: 'bot', text: config.greeting || 'Hello! I can help pre-qualify your insurance lead.' },
    { role: 'bot', text: 'What type of insurance do you need? Auto, Home, Life, or Business.' }
  ])
  const scrollRef = useRef(null)

  const sessionId = useMemo(() => {
    let s = localStorage.getItem(sessionKey)
    if (!s) { s = uid(); localStorage.setItem(sessionKey, s) }
    return s
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  async function sendMessage() {
    const text = input.trim()
    if (!text) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text }])
    setLoading(true)

    try {
      const res = await fetch(`${config.apiBaseUrl || ''}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: text })
      })
      const data = await res.json()
      if (data?.botMessage) {
        setMessages(prev => [...prev, { role: 'bot', text: data.botMessage }])
      }
      if (data?.errors?.length) {
        setMessages(prev => [...prev, { role: 'bot', text: `Validation: ${data.errors.join(', ')}` }])
      }
      if (typeof data?.step === 'number') setStep(data.step)
      if (data?.done && data?.payload) {
        setMessages(prev => [...prev, { role: 'bot', text: `Thanks ${data.payload.name || ''}! We have submitted your request.` }])
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, there was a network error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div id="ai-chatbot-container">
      {!isOpen && (
        <button
          className="ai-chatbot-bubble"
          aria-label="Open chat"
          style={{ background: primary }}
          onClick={() => setIsOpen(true)}
        >
          💬
        </button>
      )}

      {isOpen && (
        <div className="ai-chatbot-window" role="dialog" aria-label="AI Chatbot">
          <div className="ai-chatbot-header">
            {config.logo ? <img src={config.logo} alt="logo" /> : null}
            <div className="ai-chatbot-title" style={{ color: '#111827' }}>
              {config.title || 'AI Insurance Assistant'}
            </div>
            <button aria-label="Close chat" style={{ marginLeft: 'auto', background: 'transparent', border: 0, fontSize: 18, cursor: 'pointer' }} onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div ref={scrollRef} className="ai-chatbot-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`ai-msg ${m.role}`} style={m.role === 'user' ? { background: primary } : {}}>{m.text}</div>
            ))}
            {loading && (
              <div className="ai-typing">
                <span className="ai-dot"></span>
                <span className="ai-dot"></span>
                <span className="ai-dot"></span>
              </div>
            )}
          </div>

          <div className="ai-chatbot-input">
            <input
              placeholder={step >= 4 ? 'Enter your phone number' : 'Type your message'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' ? sendMessage() : null}
            />
            <button style={{ background: primary }} onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}
    </div>
  )
}
