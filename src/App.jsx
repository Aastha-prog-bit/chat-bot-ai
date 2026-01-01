import ChatbotIcon from "./components/ChatbotIcon";
import ChatMessage from "./components/ChatMessage";
import ChatForm from "./components/ChatForm";
import "./App.css";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useState, useRef, useEffect } from "react";

console.log("🔑 GEMINI KEY:", import.meta.env.VITE_GEMINI_API_KEY);

if (!import.meta.env.VITE_GEMINI_API_KEY) {
  console.error("❌ Missing VITE_GEMINI_API_KEY in .env file!");
}

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

const App = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const chatBodyRef = useRef();

  const generateBotResponse = async (history) => {
    const updateHistory = (text) => {
      setChatHistory((prev) => [
        ...prev.filter((msg) => msg.text !== "Thinking..."),
        { role: "model", text: text },
      ]);
    };

    // Add "Thinking..." message
    setChatHistory((prev) => [...prev, { role: "model", text: "Thinking..." }]);

    try {
      // ✅ FORCE v1beta API + CORRECT MODEL (matches your working curl)
      const model = genAI.getGenerativeModel(
        { model: "gemini-2.5-flash" },
        { apiVersion: "v1beta" }  // Forces v1beta endpoint
      );
      
      const messages = history.map((msg) => msg.text).join('\n');
      const fullPrompt = `Chat history:\n${messages}\n\nAssistant:`;
      
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const botResponse = response.text();
      
      updateHistory(botResponse);
    } catch (error) {
      console.error("Error:", error);
      let errorMessage = "Sorry, something went wrong. Please try again.";
      
      if (error.message.includes('429') || error.message.includes('quota')) {
        errorMessage = "⏳ Free quota reached. Wait 15s or try tomorrow!";
      } else if (error.message.includes('404')) {
        errorMessage = "Model not found. Your API key works but quota exhausted.";
      }
      
      updateHistory(errorMessage);
    }
  };

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({ 
        top: chatBodyRef.current.scrollHeight, 
        behavior: "smooth" 
      });
    }
  }, [chatHistory]);

  return (
    <div className="container">
      <div className="chatbot-popup">
        <div className="chat-header">
          <div className="header-info">
            <ChatbotIcon />
            <h2 className="logo-text">Chatbot</h2>
          </div>
        </div>

        <div ref={chatBodyRef} className="chat-body">
          <div className="message bot-message">
            <ChatbotIcon />
            <p className="message-text">
              Hey! How can i help you🚀<br/>
              
            </p>
          </div>

          {chatHistory.map((chat, index) => (
            <ChatMessage key={index} chat={chat} />
          ))}
        </div>

        <div className="chat-footer">
          <ChatForm 
            setChatHistory={setChatHistory} 
            generateBotResponse={generateBotResponse} 
            chatHistory={chatHistory} 
          />
        </div>
      </div>
    </div>
  );
};

export default App;
