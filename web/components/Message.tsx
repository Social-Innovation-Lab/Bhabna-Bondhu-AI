import { ChatMessage } from "@/lib/api";

interface MessageProps {
  message: ChatMessage;
  personaAvatar?: string;
}

export default function Message({ message, personaAvatar }: MessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} message-bubble`}>
      <div className={`flex gap-3 max-w-[85%] ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        <div className="flex-shrink-0 pt-1">
          {isUser ? (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <span className="text-lg">👤</span>
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center shadow-md border border-purple-200/50">
              <span className="text-xl">{personaAvatar || "🤖"}</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div
            className={`rounded-2xl px-5 py-3 shadow-md ${
              isUser
                ? "bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 text-white shadow-purple-500/20"
                : "glass text-gray-800 border border-purple-100"
            }`}
          >
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          </div>
          {message.sources && message.sources.length > 0 && (
            <div className="mt-2 flex items-center gap-2 text-xs text-purple-600 bg-purple-50 rounded-lg px-3 py-1.5 w-fit">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
              <span className="font-medium">
                {message.sources.length} source{message.sources.length > 1 ? 's' : ''} referenced
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
