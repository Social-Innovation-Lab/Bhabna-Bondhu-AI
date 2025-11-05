import { Persona } from "@/lib/api";

interface PersonaBadgeProps {
  persona: Persona;
  onClick: () => void;
}

export default function PersonaBadge({ persona, onClick }: PersonaBadgeProps) {
  return (
    <button
      onClick={onClick}
      className="group relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-md p-5 hover:shadow-2xl transition-all duration-300 text-left w-full border-2 border-transparent hover:border-purple-400 transform hover:-translate-y-1 overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative">
        <div className="flex items-start mb-3">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-50 to-indigo-50 flex items-center justify-center mr-3 shadow-sm group-hover:shadow-md transition-shadow">
            <span className="text-3xl">{persona.avatar}</span>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors leading-tight">
              {persona.display_name}
            </h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5">{persona.era}</p>
          </div>
        </div>
        
        <p className="text-xs text-gray-600 italic mb-3 leading-relaxed line-clamp-2">
          {persona.voice}
        </p>
        
        <div className="flex flex-wrap gap-1.5">
          {persona.strengths.slice(0, 3).map((strength) => (
            <span
              key={strength}
              className="inline-block bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 text-xs px-2.5 py-1 rounded-full font-medium"
            >
              {strength}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
