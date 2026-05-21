import { Send } from 'lucide-react';

const MessageInput = ({ messageText, setMessageText, handleSendMessage }) => {
  return (
    <form className="chat-input-area" onSubmit={handleSendMessage}>
      <input 
        type="text" 
        placeholder="Напишите сообщение..." 
        value={messageText}
        onChange={(e) => setMessageText(e.target.value)}
        autoComplete="off"
      />
      <button type="submit" className="btn-send" disabled={!messageText.trim()}>
        <Send size={20}/>
      </button>
    </form>
  );
};

export default MessageInput;
