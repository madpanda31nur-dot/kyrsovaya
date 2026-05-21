import { Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ChatSidebar = ({ conversations, conversationId, user }) => {
  const navigate = useNavigate();

  const getOtherParticipant = (participants) => {
    return participants.find(p => p._id !== user._id) || participants[0];
  };

  return (
    <div className="chat-sidebar">
      <h2 className="chat-sidebar-title">Диалоги</h2>
      <div className="conversations-list">
        {conversations.length === 0 ? (
          <p className="no-chats">Нет активных диалогов</p>
        ) : (
          conversations.map(conv => {
            const otherUser = getOtherParticipant(conv.participants);
            return (
              <div 
                key={conv._id} 
                className={`conversation-item ${conv._id === conversationId ? 'active' : ''}`}
                onClick={() => navigate(`/messages/${conv._id}`)}
              >
                <div className="conv-avatar">{otherUser.name.charAt(0)}</div>
                <div className="conv-info">
                  <h4 className="conv-name">{otherUser.name}</h4>
                  <p className="conv-ad"><Car size={12}/> {conv.ad?.title}</p>
                  <p className="conv-last-msg">{conv.lastMessage}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
