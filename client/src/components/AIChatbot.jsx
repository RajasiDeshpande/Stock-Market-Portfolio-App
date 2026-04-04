import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { MessageSquare, X, Send, User, Bot, Loader2, Sparkles } from 'lucide-react';
import './AIChatbot.css';

const AIChatbot = ({ portfolio }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hello! I'm your AI Financial Assistant. How can I help you analyze your portfolio today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: userMsg });
      setMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I'm having trouble connecting to the AI brain right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`ai-chatbot-wrapper ${isOpen ? 'active' : ''}`}>
      {/* Floating Button */}
      {!isOpen && (
        <button className="chat-toggle-btn" onClick={() => setIsOpen(true)}>
          <Sparkles className="chat-icon-sparkle" />
          <MessageSquare className="chat-icon-main" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window glass-panel shadow-lg">
          <div className="chat-header">
            <div className="chat-title">
              <Bot size={20} className="text-primary" />
              <h3>AI Assistant</h3>
            </div>
            <button className="close-btn" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message-bubble ${msg.role}`}>
                <div className="avatar">
                  {msg.role === 'bot' ? <Bot size={14} /> : <User size={14} />}
                </div>
                <div className="message-text">
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message-bubble bot thinking">
                 <Loader2 size={14} className="animate-spin" />
                 <span>Analyzing markets...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSend}>
            <input 
              type="text" 
              placeholder="Ask anything about your portfolio..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={loading || !input.trim()}>
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
