// Defensive polyfills for certain bundling environments
if (typeof window !== 'undefined') {
  // Ensure global/globalThis compatibility
  if (!window.global) window.global = window
  // Ensure process exists to satisfy libraries checking process.env
  if (!window.process) window.process = { env: {} }
  else if (!window.process.env) window.process.env = {}
}

import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

function ensureMount() {
  let container = document.getElementById('ai-chatbot')
  if (!container) {
    container = document.createElement('div')
    container.id = 'ai-chatbot'
    document.body.appendChild(container)
  }
  let portal = document.getElementById('ai-chatbot-container')
  if (!portal) {
    portal = document.createElement('div')
    portal.id = 'ai-chatbot-container'
    container.appendChild(portal)
  }
  return portal
}

function getConfig() {
  const cfg = window.ChatbotConfig || {}
  return {
    primaryColor: cfg.primaryColor || '#2563eb',
    logo: cfg.logo || '',
    greeting: cfg.greeting || 'Hello! How can I help you today?',
    apiBaseUrl: (cfg.apiBaseUrl || '').replace(/\/$/, '')
  }
}

function mount() {
  const target = ensureMount()
  const root = createRoot(target)
  root.render(React.createElement(App, { config: getConfig() }))
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  mount()
} else {
  window.addEventListener('DOMContentLoaded', mount)
}

// Expose optional init for advanced embedding scenarios
window.ChatbotWidget = {
  init: (config) => {
    window.ChatbotConfig = Object.assign({}, window.ChatbotConfig || {}, config || {})
    mount()
  }
}
