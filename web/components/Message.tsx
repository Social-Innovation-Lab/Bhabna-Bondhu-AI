import { ChatMessage } from "@/lib/api";

interface MessageProps {
  message: ChatMessage;
  personaAvatar?: string;
}

export default function Message({ message, personaAvatar }: MessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}>
      <div className={`flex gap-3 max-w-[80%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        <div className="flex-shrink-0">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
              👤
            </div>
          ) : (
            <div className="text-2xl">{personaAvatar || "🤖"}</div>
          )}
        </div>
        <div>
          <div
            className={`rounded-lg px-4 py-2 ${
              isUser
                ? "bg-blue-500 text-white"
                : "bg-white text-gray-900 shadow-md"
            }`}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          {message.sources && message.sources.length > 0 && (
            <div className="mt-2 text-xs text-gray-500 italic">
              Sources: Educational content
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
