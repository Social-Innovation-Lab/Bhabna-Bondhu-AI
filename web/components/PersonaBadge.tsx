import { Persona } from "@/lib/api";

interface PersonaBadgeProps {
  persona: Persona;
  onClick: () => void;
}

export default function PersonaBadge({ persona, onClick }: PersonaBadgeProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-xl transition-shadow duration-200 border-2 border-transparent hover:border-indigo-500"
    >
      <div className="text-5xl mb-4">{persona.avatar}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {persona.name}
      </h3>
      <p className="text-sm text-gray-600 mb-2">{persona.era}</p>
      <p className="text-sm font-medium text-indigo-600 mb-3">
        {persona.field}
      </p>
      <p className="text-sm text-gray-700">
        {persona.description}
      </p>
    </div>
  );
}
