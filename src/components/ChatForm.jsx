import { useRef } from "react";

const ChatForm = ({ setChatHistory, generateBotResponse, chatHistory }) => {
  const inputRef = useRef();

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = inputRef.current.value.trim();
    if (!userMessage) return;

    inputRef.current.value = "";

    // 1. Add user message and a "Thinking..." placeholder
    const newHistory = [
      ...chatHistory,
      { role: "user", text: userMessage },
      { role: "model", text: "Thinking..." },
    ];

    setChatHistory(newHistory);

    // 2. Trigger API call
    generateBotResponse(newHistory.filter(msg => msg.text !== "Thinking..."));
  };

  return (
    <form action="#" className="chat-form" onSubmit={handleFormSubmit}>
      <input ref={inputRef} type="text" placeholder="Type a message..." className="message-input" required />
      <button className="material-symbols-rounded  ">send</button>
    </form>
  );
};

export default ChatForm;