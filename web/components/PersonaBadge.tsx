import { Persona } from "@/lib/api";

interface PersonaBadgeProps {
  persona: Persona;
  onClick: () => void;
}

export default function PersonaBadge({ persona, onClick }: PersonaBadgeProps) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow duration-200 text-left w-full border-2 border-transparent hover:border-indigo-500"
    >
      <div className="flex items-center mb-3">
        <span className="text-4xl mr-3">{persona.avatar}</span>
        <div>
          <h3 className="text-xl font-bold text-gray-900">
            {persona.display_name}
          </h3>
          <p className="text-sm text-gray-600">{persona.era}</p>
        </div>
      </div>
      
      <p className="text-sm text-gray-700 italic mb-3">
        {persona.voice}
      </p>
      
      <div className="flex flex-wrap gap-2">
        {persona.strengths.slice(0, 3).map((strength) => (
          <span
            key={strength}
            className="inline-block bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded"
          >
            {strength}
          </span>
        ))}
      </div>
    </button>
  );
}
