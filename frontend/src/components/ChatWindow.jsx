import { useEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

const ChatWindow = ({ currentChat, user, messageText, setMessageText, handleSendMessage }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentChat) {
      scrollToBottom();
    }
  }, [currentChat, currentChat?.messages?.length]);

  const getOtherParticipant = (participants) => {
    return participants.find(p => p._id !== user._id) || participants[0];
  };

  if (!currentChat) {
    return (
      <div className="chat-main">
        <div className="chat-empty">
          <MessageCircle size={64} className="empty-icon" />
          <p>Выберите диалог слева, чтобы начать общение</p>
        </div>
      </div>
    );
  }

  const otherUser = getOtherParticipant(currentChat.participants);

  return (
    <div className="chat-main">
      <div className="chat-header">
        <div className="chat-header-info">
          <h3>{otherUser.name}</h3>
          <span className="online-status">В сети</span>
        </div>
        <span className="chat-ad-link">{currentChat.ad?.title} • {currentChat.ad?.price} ₸</span>
      </div>
      
      <div className="chat-messages">
        {currentChat.messages.map((msg, idx) => {
          const isMine = msg.sender._id === user._id || msg.sender === user._id;
          return <MessageBubble key={idx} msg={msg} isMine={isMine} />;
        })}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput 
        messageText={messageText} 
        setMessageText={setMessageText} 
        handleSendMessage={handleSendMessage} 
      />
    </div>
  );
};

export default ChatWindow;
