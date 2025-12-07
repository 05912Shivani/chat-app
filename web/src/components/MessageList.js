"use client";
export default function MessageList({ messages, scrollRef, currentUser }) {
  return (
    <div className="flex flex-col gap-3">
      {messages.map((msg) => {
        const isSent = msg.isSent !== undefined ? msg.isSent : String(msg.sender) === String(currentUser);
        const timestamp = msg.createdAt || msg.timestamp;
        
        return (
          <div key={msg._id} className={`flex ${isSent ? 'justify-end' : 'justify-start'} items-end gap-2`}>
            {!isSent && (
              <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {String(msg.sender || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
              isSent 
                ? 'bg-indigo-600 text-white rounded-br-sm' 
                : 'bg-gray-200 text-gray-900 rounded-bl-sm'
            }`}>
              <div className="text-sm whitespace-pre-wrap break-words">{msg.text || msg.ciphertext}</div>
              <div className={`text-xs mt-1 ${
                isSent ? 'text-indigo-100' : 'text-gray-500'
              }`}>
                {timestamp ? new Date(timestamp).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : ''}
              </div>
            </div>
            {isSent && (
              <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {String(msg.sender || 'U').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        );
      })}
      <div ref={scrollRef} />
    </div>
  );
}
