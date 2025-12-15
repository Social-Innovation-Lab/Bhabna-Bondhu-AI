import { Persona } from "@/lib/api";

interface PersonaBadgeProps {
  persona: Persona;
  onClick: () => void;
}

export default function PersonaBadge({ persona, onClick }: PersonaBadgeProps) {
  return (
    <button
      onClick={onClick}
      className="persona-card group w-full text-left glass rounded-2xl p-5 border border-white/50 shadow-lg hover:shadow-glow transition-all duration-300"
    >
      <div className="flex items-start gap-4">
        <div className="persona-avatar flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg">
          <span className="text-3xl filter drop-shadow-md">{persona.avatar}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 text-lg group-hover:text-gradient transition-colors">
            {persona.display_name}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">{persona.era}</p>
          <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
            {persona.voice}
          </p>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-1.5 mt-4">
        {persona.strengths?.slice(0, 3).map((strength, idx) => (
          <span
            key={idx}
            className="px-2.5 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 border border-purple-200/50"
          >
            {strength}
          </span>
        ))}
      </div>
      
      <div className="mt-4 flex items-center gap-2 text-sm font-medium text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
        <span>Start conversation</span>
        <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </div>
    </button>
  );
}
