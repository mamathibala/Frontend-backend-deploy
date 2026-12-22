import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

function App() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Loading messages...");

  async function loadMessages() {
    setStatus("Loading messages...");

    try {
      const response = await fetch(`${API_URL}/api/messages`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load messages");
      }

      setMessages(data);
      setStatus(data.length ? "" : "No messages yet.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  async function addMessage(event) {
    event.preventDefault();
    const message = text.trim();

    if (!message) {
      return;
    }

    setStatus("Saving...");

    try {
      const response = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save message");
      }

      setMessages((current) => [data, ...current]);
      setText("");
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="card">
        <p className="eyebrow">React + Node + Supabase</p>
        <h1>Simple messages</h1>
        <p className="intro">
          Add a message and it will be stored in your Supabase database.
        </p>

        <form onSubmit={addMessage}>
          <label htmlFor="message">Message</label>
          <div className="form-row">
            <input
              id="message"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type a message..."
              maxLength={500}
              required
            />
            <button type="submit">Add</button>
          </div>
        </form>

        {status && <p className="status">{status}</p>}

        <ul className="messages">
          {messages.map((message) => (
            <li key={message.id}>
              <p>{message.text}</p>
              <time>
                {new Date(message.created_at).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default App;
