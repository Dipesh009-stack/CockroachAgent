import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  MessageSquareText,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import './styles.css';

const suggestedQuestions = [
  'What changed in our weekend dinner sales?',
  'Summarize the latest supplier invoices.',
  'Which menu items should we promote tonight?',
  'Find gaps in our staff schedule for Monday.',
];

const sources = [
  { name: 'April sales export.csv', type: 'POS data', freshness: 'Updated 2h ago', status: 'Indexed' },
  { name: 'Spring menu notes.pdf', type: 'Menu docs', freshness: 'Updated yesterday', status: 'Indexed' },
  { name: 'Supplier invoices', type: 'Storage folder', freshness: '12 files', status: 'Watching' },
];

const metrics = [
  { label: 'Indexed docs', value: '128' },
  { label: 'Open tasks', value: '9' },
  { label: 'Avg. answer time', value: '4.2s' },
];

const initialMessages = [
  {
    role: 'assistant',
    text:
      'Good morning. I can help inspect sales, menu notes, supplier invoices, schedules, and uploaded restaurant documents. What would you like to understand first?',
  },
];

function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [activeQuestion, setActiveQuestion] = useState(suggestedQuestions[0]);
  const [isSending, setIsSending] = useState(false);

  const currentDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }).format(new Date()),
    [],
  );

  async function submitMessage(messageText = input) {
    const trimmed = messageText.trim();
    if (!trimmed || isSending) return;

    const userMessage = { role: 'user', text: trimmed };
    const history = messages.map((message) => ({
      role: message.role,
      content: message.text,
    }));

    setMessages((existing) => [...existing, userMessage]);
    setInput('');
    setActiveQuestion(trimmed);
    setIsSending(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: trimmed,
          business_id: 'harbor-table',
          history,
        }),
      });

      if (!response.ok) {
        throw new Error(`Chat request failed with ${response.status}`);
      }

      const data = await response.json();
      setMessages((existing) => [
        ...existing,
        {
          role: 'assistant',
          text: data.answer,
        },
      ]);
    } catch (error) {
      setMessages((existing) => [
        ...existing,
        {
          role: 'assistant',
          text:
            'I could not reach the FastAPI backend yet. Start it on port 8000 and I will send this question through the API.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Workspace navigation">
        <div className="brand">
          <div className="brand-mark">CA</div>
          <div>
            <strong>Cockroach Agent</strong>
            <span>Business Assistant</span>
          </div>
        </div>

        <button className="business-switcher" type="button">
          <span>
            <strong>Harbor Table</strong>
            <small>Restaurant workspace</small>
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>

        <nav className="nav-list">
          <a className="nav-item active" href="#chat">
            <MessageSquareText size={18} />
            Chat
          </a>
          <a className="nav-item" href="#dashboard">
            <LayoutDashboard size={18} />
            Dashboard
          </a>
          <a className="nav-item" href="#documents">
            <FileText size={18} />
            Documents
          </a>
          <a className="nav-item" href="#analytics">
            <BarChart3 size={18} />
            Analytics
          </a>
          <a className="nav-item" href="#tasks">
            <ClipboardList size={18} />
            Tasks
          </a>
          <a className="nav-item" href="#team">
            <Users size={18} />
            Team
          </a>
        </nav>

        <div className="sidebar-footer">
          <button className="ghost-icon-button" type="button" aria-label="Settings">
            <Settings size={18} />
          </button>
          <button className="ghost-icon-button" type="button" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <button className="ghost-icon-button" type="button" aria-label="History">
            <History size={18} />
          </button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{currentDate}</p>
            <h1>Restaurant intelligence console</h1>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} aria-hidden="true" />
              <input type="search" placeholder="Search docs, chats, tasks" />
            </label>
            <button className="primary-button" type="button">
              <Plus size={18} />
              New workspace
            </button>
          </div>
        </header>

        <section className="content-grid" id="chat">
          <section className="chat-panel" aria-label="Assistant chat">
            <div className="panel-header">
              <div>
                <p className="eyebrow">AI assistant</p>
                <h2>Ask about the business</h2>
              </div>
              <span className="status-pill">
                <ShieldCheck size={15} />
                Local preview
              </span>
            </div>

            <div className="suggestion-row" aria-label="Suggested prompts">
              {suggestedQuestions.map((question) => (
                <button
                  className={question === activeQuestion ? 'prompt-chip selected' : 'prompt-chip'}
                  key={question}
                  type="button"
                  onClick={() => {
                    setActiveQuestion(question);
                    setInput(question);
                  }}
                >
                  {question}
                </button>
              ))}
            </div>

            <div className="message-list">
              {messages.map((message, index) => (
                <article className={`message ${message.role}`} key={`${message.role}-${index}`}>
                  <div className="avatar" aria-hidden="true">
                    {message.role === 'assistant' ? <Bot size={17} /> : 'D'}
                  </div>
                  <p>{message.text}</p>
                </article>
              ))}
            </div>

            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                submitMessage();
              }}
            >
              <button className="composer-icon" type="button" aria-label="Attach file">
                <Paperclip size={18} />
              </button>
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about sales, menus, schedules, invoices, or policies"
                disabled={isSending}
              />
              <button className="send-button" type="submit" aria-label="Send message" disabled={isSending}>
                <Send size={18} />
              </button>
            </form>
          </section>

          <aside className="context-panel" aria-label="Business context">
            <section className="upload-zone" id="documents">
              <div className="upload-icon">
                <Upload size={22} />
              </div>
              <h2>Upload business data</h2>
              <p>Drop menus, invoices, shift notes, sales exports, or policies here for indexing.</p>
              <button className="secondary-button" type="button">
                <Upload size={17} />
                Choose files
              </button>
            </section>

            <section className="metric-grid" aria-label="Workspace metrics">
              {metrics.map((metric) => (
                <div className="metric-card" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </section>

            <section className="source-list" aria-label="Connected sources">
              <div className="section-title">
                <h2>Knowledge sources</h2>
                <button className="ghost-icon-button" type="button" aria-label="Add source">
                  <Plus size={18} />
                </button>
              </div>
              {sources.map((source) => (
                <article className="source-card" key={source.name}>
                  <div className="source-icon">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h3>{source.name}</h3>
                    <p>{source.type} - {source.freshness}</p>
                  </div>
                  <span>{source.status}</span>
                </article>
              ))}
            </section>

            <section className="agenda-card">
              <div className="section-title">
                <h2>Today</h2>
                <CalendarDays size={18} />
              </div>
              <ul>
                <li>Review weekend staffing forecast</li>
                <li>Check seafood supplier variance</li>
                <li>Draft Monday prep summary</li>
              </ul>
            </section>
          </aside>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
