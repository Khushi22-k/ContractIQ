import { useState, useEffect } from "react";


const sidebarChats = [
  { id: 1, title: "", active: true },

];

const NavIcon = ({ children, label }) => (
  <button
    title={label}
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px",
      width: "100%",
      padding: "10px 14px",
      borderRadius: "10px",
      border: "none",
      background: "transparent",
      color: "#5a1a3a",
      fontSize: "14px",
      fontFamily: "'Lora', serif",
      cursor: "pointer",
      transition: "background 0.15s",
    }}
    onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.45)")}
    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
  >
    {children}
  </button>
);

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi Khushi 😊\n\nWhat are we working on today — your Contract AI project, Power BI dashboards, or something new?" },
  ]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeChat, setActiveChat] = useState(1);
  const [documents, setDocuments] = useState([]);

  // Fetch documents from backend on component mount
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await fetch("http://localhost:5000/auth/my_document", {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          },
        });
        
        const data = await response.json();
        if (data.documents) {
          setDocuments(data.documents);
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
      }
    };

    fetchDocuments();
  }, []);

  const sendMessage = async () => {
  if (!input.trim()) return;

  const userMessage = input;

  // Add user message
  setMessages(prev => [...prev, { role: "user", text: userMessage }]);
  setInput("");

  try {
    const response = await fetch("http://localhost:5000/auth/chatresponse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("access_token")}`
      },
      body: JSON.stringify({
        question: userMessage,
        contract_id: activeChat   // ✅ IMPORTANT
      }),
    });

    const data = await response.json();

    setMessages(prev => [
      ...prev,
      { role: "assistant", text: data.response }
    ]);

  } catch (error) {
    console.error("Error fetching chat response:", error);
    setMessages(prev => [
      ...prev,
      { role: "assistant", text: "Sorry, I encountered an error. Please try again." }
    ]);
  }
};


  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Lora', serif", background: "#fdf6f0" }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e8a0c0; border-radius: 10px; }
        textarea:focus { outline: none; }
        .chat-bubble-in { animation: slideIn 0.3s ease; }
        @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* Sidebar */}
      {sidebarOpen && (
        <aside style={{
          width: "260px",
          minWidth: "260px",
          background: "linear-gradient(160deg, #f9a8d4 0%, #f472b6 40%, #F5AFAF 100%)",
          display: "flex",
          flexDirection: "column",
          padding: "16px 10px",
          gap: "4px",
          overflowY: "auto",
          boxShadow: "2px 0 16px rgba(236,72,153,0.15)",
        }}>
          {/* Logo + collapse */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 10px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>✦</div>
              <span style={{ fontWeight: "600", fontSize: "15px", color: "#fff", letterSpacing: "0.02em" }}>ChatGPT</span>
              <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>▾</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} style={{ background: "transparent", border: "none", color: "white", fontSize: "18px", cursor: "pointer", opacity: 0.8 }}>⊟</button>
          </div>

          {/* Nav Items */}
          <NavIcon label="New chat">
            <span style={{ fontSize: "16px" }}>✎</span> New chat
          </NavIcon>
          <NavIcon label="Search chats">
            <span style={{ fontSize: "16px" }}>⌕</span> Search chats
          </NavIcon>
          <NavIcon label="Images">
            <span style={{ fontSize: "16px" }}>◫</span> Images
          </NavIcon>
          <NavIcon label="Apps">
            <span style={{ fontSize: "16px" }}>⊞</span> Apps
          </NavIcon>
          <NavIcon label="Codex">
            <span style={{ fontSize: "16px" }}>⌨</span> Codex
          </NavIcon>
          <NavIcon label="Projects">
            <span style={{ fontSize: "16px" }}>❑</span> Projects
          </NavIcon>

{/* Chats */}
          <div style={{ marginTop: "12px", padding: "0 4px" }}>
            <p style={{ fontSize: "11px", fontWeight: "600", color: "rgba(255,255,255,0.65)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "4px 10px 8px" }}>Your chats</p>
            {documents.length > 0 ? (
              documents.map((doc) => (
                <button
                  key={doc.contract_id}
                  onClick={() => setActiveChat(doc.contract_id)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    border: "none",
                    background: activeChat === doc.contract_id ? "rgba(255,255,255,0.35)" : "transparent",
                    color: activeChat === doc.contract_id ? "#5a1a3a" : "rgba(255,255,255,0.9)",
                    fontSize: "13.5px",
                    fontFamily: "'Lora', serif",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    transition: "background 0.15s",
                    marginBottom: "2px",
                    fontWeight: activeChat === doc.contract_id ? "600" : "400",
                  }}
                  onMouseEnter={e => { if (activeChat !== doc.contract_id) e.currentTarget.style.background = "rgba(255,255,255,0.2)"; }}
                  onMouseLeave={e => { if (activeChat !== doc.contract_id) e.currentTarget.style.background = "transparent"; }}
                >
                  {doc.contract_name}
                </button>
              ))
            ) : (
              sidebarChats.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setActiveChat(chat.id)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    border: "none",
                    background: activeChat === chat.id ? "rgba(255,255,255,0.35)" : "transparent",
                    color: activeChat === chat.id ? "#5a1a3a" : "rgba(255,255,255,0.9)",
                    fontSize: "13.5px",
                    fontFamily: "'Lora', serif",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    transition: "background 0.15s",
                    marginBottom: "2px",
                    fontWeight: activeChat === chat.id ? "600" : "400",
                  }}
                  onMouseEnter={e => { if (activeChat !== chat.id) e.currentTarget.style.background = "rgba(255,255,255,0.2)"; }}
                  onMouseLeave={e => { if (activeChat !== chat.id) e.currentTarget.style.background = "transparent"; }}
                >
                  {chat.title}
                </button>
              ))
            )}
          </div>

          {/* User */}
          <div style={{ marginTop: "auto", padding: "10px 10px 4px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#be185d", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "13px", fontWeight: "700" }}>KH</div>
              <div>
                <p style={{ fontSize: "13px", fontWeight: "600", color: "#fff" }}>Khushi sharma</p>
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)" }}>Free</p>
              </div>
            </div>
            <button style={{ background: "rgba(255,255,255,0.3)", border: "none", borderRadius: "8px", padding: "5px 10px", color: "#5a1a3a", fontSize: "12px", fontWeight: "600", cursor: "pointer", fontFamily: "'Lora', serif" }}>Upgrade</button>
          </div>
        </aside>
      )}

      {/* Main chat */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", background: "linear-gradient(180deg, #fffaf5 0%, #fdf0e8 100%)", position: "relative", overflow: "hidden" }}>
        {/* Top bar */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", borderBottom: "1px solid rgba(236,72,153,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {!sidebarOpen && (
              <button onClick={() => setSidebarOpen(true)} style={{ background: "transparent", border: "none", fontSize: "20px", cursor: "pointer", color: "#ec4899" }}>☰</button>
            )}
            <span style={{ fontWeight: "600", fontSize: "15px", color: "#5a1a3a" }}>ChatGPT ▾</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button style={{ display: "flex", alignItems: "center", gap: "6px", background: "linear-gradient(135deg, #fce7f3, #fbcfe8)", border: "1px solid #f9a8d4", borderRadius: "20px", padding: "6px 14px", color: "#be185d", fontSize: "13px", fontWeight: "600", cursor: "pointer", fontFamily: "'Lora', serif" }}>
              ✦ Get Plus
            </button>
            <button style={{ background: "transparent", border: "1px solid #f9a8d4", borderRadius: "20px", padding: "6px 14px", color: "#be185d", fontSize: "13px", cursor: "pointer", fontFamily: "'Lora', serif" }}>↑ Share</button>
          </div>
        </header>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "32px 60px", display: "flex", flexDirection: "column", gap: "24px" }}>
          {messages.map((msg, i) => (
            <div key={i} className="chat-bubble-in" style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "user" ? (
                <div style={{
                  background: "linear-gradient(135deg, #fce7f3, #f9a8d4)",
                  borderRadius: "18px 18px 4px 18px",
                  padding: "12px 18px",
                  maxWidth: "65%",
                  fontSize: "14.5px",
                  color: "#5a1a3a",
                  lineHeight: "1.6",
                  boxShadow: "0 2px 12px rgba(236,72,153,0.15)",
                }}>
                  {msg.text}
                </div>
              ) : (
                <div style={{ maxWidth: "70%" }}>
                  <p style={{ fontSize: "15px", color: "#3d1a2e", lineHeight: "1.75", whiteSpace: "pre-line" }}>{msg.text}</p>
                  <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                    {["☆", "👍", "👎", "⤴", "↺", "···"].map((icon, j) => (
                      <button key={j} style={{ background: "transparent", border: "none", color: "#c084ac", fontSize: "15px", cursor: "pointer", padding: "2px 4px", borderRadius: "6px", transition: "background 0.1s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(236,72,153,0.1)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >{icon}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding: "16px 60px 20px" }}>
          <div style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "10px",
            background: "white",
            border: "1.5px solid #f9a8d4",
            borderRadius: "18px",
            padding: "12px 16px",
            boxShadow: "0 4px 20px rgba(236,72,153,0.1)",
          }}>
            <button style={{ background: "transparent", border: "none", fontSize: "20px", color: "#ec4899", cursor: "pointer", padding: "2px" }}>+</button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
              placeholder="Ask anything"
              style={{
                flex: 1,
                border: "none",
                resize: "none",
                fontSize: "14.5px",
                fontFamily: "'Lora', serif",
                color: "#3d1a2e",
                background: "transparent",
                lineHeight: "1.5",
                maxHeight: "120px",
                overflowY: "auto",
              }}
            />
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <button style={{ background: "transparent", border: "none", fontSize: "18px", color: "#c084ac", cursor: "pointer" }}>🎤</button>
              <button
                onClick={sendMessage}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: input.trim() ? "linear-gradient(135deg, #ec4899, #be185d)" : "#f3e8ee",
                  border: "none",
                  color: input.trim() ? "white" : "#c084ac",
                  fontSize: "16px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.2s",
                }}
              >▶</button>
            </div>
          </div>
          <p style={{ textAlign: "center", fontSize: "11px", color: "#c084ac", marginTop: "8px" }}>ChatGPT can make mistakes. Check important info.</p>
        </div>
      </main>
    </div>
  );
}