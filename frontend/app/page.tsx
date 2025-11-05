"use client";

import { useState, useEffect } from "react";

interface Persona {
  id: string;
  name: string;
  era: string;
  field: string;
  description: string;
  avatar: string;
}

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPersonas();
  }, []);

  const fetchPersonas = async () => {
    try {
      const response = await fetch("/api/personas");
      const data = await response.json();
      setPersonas(data.personas || []);
    } catch (error) {
      console.error("Error fetching personas:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Bhabna Bondhu
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Chat with classic thinkers and explore ideas
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!selectedPersona ? (
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Choose a Persona to Chat With
            </h2>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
                <p className="mt-4 text-gray-600">Loading personas...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {personas.map((persona) => (
                  <div
                    key={persona.id}
                    onClick={() => setSelectedPersona(persona)}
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
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <span className="text-4xl">{selectedPersona.avatar}</span>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedPersona.name}
                  </h2>
                  <p className="text-sm text-gray-600">{selectedPersona.field}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPersona(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
              >
                Change Persona
              </button>
            </div>
            
            <div className="border-t pt-6">
              <p className="text-center text-gray-600">
                Chat interface will be implemented in the next step!
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
