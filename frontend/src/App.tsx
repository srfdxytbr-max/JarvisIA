import { FormEvent, useEffect, useState } from "react";
import {
  Activity,
  ArrowUp,
  Command,
  Cpu,
  Menu,
  Plus,
  Settings2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Conversation = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

const API_URL = "http://127.0.0.1:8000";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

  async function checkApi() {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      setApiOnline(response.ok);
      return response.ok;
    } catch {
      setApiOnline(false);
      return false;
    }
  }

  async function loadConversations() {
    try {
      const response = await fetch(`${API_URL}/api/conversations`);
      if (!response.ok) throw new Error("Não foi possível carregar as conversas.");

      const data: Conversation[] = await response.json();
      setConversations(data);

      if (data.length > 0) {
        await openConversation(data[0].id);
      }
    } catch {
      setApiOnline(false);
    }
  }

  async function openConversation(id: string) {
    try {
      const response = await fetch(`${API_URL}/api/conversations/${id}/messages`);
      if (!response.ok) throw new Error("Não foi possível abrir esta conversa.");

      const data: Message[] = await response.json();
      setConversationId(id);
      setMessages(data);
    } catch {
      setApiOnline(false);
    }
  }

  useEffect(() => {
    void checkApi().then((online) => {
      if (online) void loadConversations();
    });
  }, []);

  function startNewConversation() {
    setConversationId(null);
    setMessages([]);
    setInput("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || sending) return;

    const temporaryId = `local-${Date.now()}`;
    setMessages((current) => [
      ...current,
      { id: temporaryId, role: "user", content: message },
    ]);
    setInput("");
    setSending(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          conversation_id: conversationId,
        }),
      });

      if (!response.ok) throw new Error("A API retornou um erro.");

      const data: {
        conversation_id: string;
        conversation_title: string;
        reply: string;
      } = await response.json();

      setConversationId(data.conversation_id);
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
      setConversations((current) => {
        const existing = current.filter((item) => item.id !== data.conversation_id);
        return [
          {
            id: data.conversation_id,
            title: data.conversation_title,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          ...existing,
        ];
      });
      setApiOnline(true);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content:
            "Não consegui alcançar o servidor local. Verifique se o backend está iniciado no notebook.",
        },
      ]);
      setApiOnline(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <div><strong>JARVIS</strong><span>PERSONAL INTELLIGENCE</span></div>
        </div>

        <button className="new-chat" onClick={startNewConversation}>
          <Plus size={17} /> Nova conversa
        </button>

        <div className="side-label">ESPAÇO DE TRABALHO</div>
        <div className="side-item active"><Command size={17} /> Assistente</div>
        <div className="side-item muted"><Cpu size={17} /> Desenvolvimento <small>EM BREVE</small></div>
        <div className="side-item muted"><ShieldCheck size={17} /> Automações <small>EM BREVE</small></div>

        <div className="history-section">
          <div className="side-label">CONVERSAS RECENTES</div>
          {conversations.length === 0 ? (
            <p className="empty-history">Suas conversas aparecerão aqui.</p>
          ) : (
            <div className="conversation-list">
              {conversations.slice(0, 8).map((conversation) => (
                <button
                  className={conversation.id === conversationId ? "history-item selected" : "history-item"}
                  key={conversation.id}
                  onClick={() => void openConversation(conversation.id)}
                  title={conversation.title}
                >
                  <span>{conversation.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="system-dot" />
            <div><strong>Sistema local</strong><span>{apiOnline ? "API conectada" : "Aguardando conexão"}</span></div>
          </div>
          <button className="settings-button"><Settings2 size={17} /> Configurações <span>EM BREVE</span></button>
          <div className="version">JARVIS CORE · V0.2.0</div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Abrir menu"><Menu size={20} /></button>
          <div className="breadcrumb">JARVIS <span>/</span> <strong>Assistente</strong></div>
          <div className="top-status"><span className={apiOnline ? "status-dot online" : "status-dot"} /> {apiOnline ? "CONECTADO" : "OFFLINE"}</div>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="orb-wrap"><div className="orb"><div className="orb-core" /></div><span className="orb-ring ring-one" /><span className="orb-ring ring-two" /></div>
              <div className="eyebrow"><Sparkles size={13} /> INTELIGÊNCIA PESSOAL</div>
              <h1>À sua disposição.</h1>
              <p>Um novo tipo de assistência começa aqui.<br />O que vamos construir hoje?</p>
              <div className="suggestions">
                <button onClick={() => setInput("Quero começar um projeto de programação.")}><span>01</span><div><strong>Desenvolvimento</strong><small>Planejar e construir projetos</small></div><ArrowUp size={15} /></button>
                <button onClick={() => setInput("Explique como o JARVIS está organizado.")}><span>02</span><div><strong>Conhecer o sistema</strong><small>Entender a arquitetura do JARVIS</small></div><ArrowUp size={15} /></button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message) => (
                <article className={`message ${message.role}`} key={message.id}>
                  <div className="message-avatar">{message.role === "assistant" ? "J" : "U"}</div>
                  <div>
                    <div className="message-author">{message.role === "assistant" ? "JARVIS" : "VOCÊ"}</div>
                    <p>{message.content}</p>
                  </div>
                </article>
              ))}
              {sending && <div className="typing">JARVIS está processando<span>···</span></div>}
            </div>
          )}
        </div>

        <div className="composer-area">
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Envie uma mensagem ao JARVIS..."
              rows={1}
              aria-label="Mensagem"
            />
            <div className="composer-footer">
              <span><Sparkles size={13} /> JARVIS está em fase inicial de desenvolvimento</span>
              <button className="send-button" type="submit" disabled={!input.trim() || sending} aria-label="Enviar mensagem"><ArrowUp size={18} /></button>
            </div>
          </form>
          <div className="disclaimer">O JARVIS ainda está aprendendo. Verifique informações importantes antes de agir.</div>
        </div>
      </section>
    </main>
  );
}
