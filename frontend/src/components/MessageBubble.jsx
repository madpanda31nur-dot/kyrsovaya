const MessageBubble = ({ msg, isMine }) => {
  return (
    <div className={`message ${isMine ? 'mine' : 'theirs'}`}>
      <div className="message-bubble">{msg.text}</div>
      <div className="message-time">
        {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
      </div>
    </div>
  );
};

export default MessageBubble;
