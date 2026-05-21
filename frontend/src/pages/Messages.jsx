import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';

const Messages = ({ isEmbedded = false }) => {
  const { conversationId } = useParams();
  const { user } = useAuth();
  
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messageText, setMessageText] = useState('');

  // Загрузка списка диалогов
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const { data } = await axios.get('/messages/conversations');
        if (data.success) {
          setConversations(data.conversations);
        }
      } catch (error) {
        console.error('Ошибка загрузки диалогов:', error);
      }
    };
    fetchConversations();
    
    // Периодическое обновление диалогов
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, []);

  // Загрузка текущего диалога
  useEffect(() => {
    if (conversationId) {
      const fetchChat = async () => {
        try {
          const { data } = await axios.get(`/messages/conversations/${conversationId}`);
          if (data.success) {
            setCurrentChat(data.conversation);
          }
        } catch (error) {
          console.error('Ошибка загрузки чата:', error);
        }
      };
      fetchChat();
      
      // Автообновление чата
      const chatInterval = setInterval(fetchChat, 5000);
      return () => clearInterval(chatInterval);
    } else {
      setCurrentChat(null);
    }
  }, [conversationId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    try {
      if (conversationId) {
        const { data } = await axios.post(`/messages/conversations/${conversationId}/reply`, {
          text: messageText
        });
        if (data.success) {
          setCurrentChat(data.conversation);
          setMessageText('');
          
          // Обновляем список диалогов (последнее сообщение)
          setConversations(prev => prev.map(conv => {
            if (conv._id === conversationId) {
              return { ...conv, lastMessage: messageText, lastMessageTime: new Date() };
            }
            return conv;
          }).sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)));
        }
      }
    } catch (error) {
      console.error('Ошибка отправки:', error);
    }
  };

  return (
    <div className={`messages-page ${isEmbedded ? 'embedded' : 'container'}`}>
      <div className="chat-layout glass-panel">
        <ChatSidebar 
          conversations={conversations} 
          conversationId={conversationId} 
          user={user} 
        />
        <ChatWindow 
          currentChat={currentChat} 
          user={user} 
          messageText={messageText} 
          setMessageText={setMessageText} 
          handleSendMessage={handleSendMessage} 
        />
      </div>
    </div>
  );
};

export default Messages;
