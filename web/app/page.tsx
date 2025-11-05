"use client";

import { useState, useEffect } from "react";
import { Persona, api } from "@/lib/api";
import Chat from "@/components/Chat";
import PersonaBadge from "@/components/PersonaBadge";

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPersonas();
  }, []);

  const loadPersonas = async () => {
    try {
      const data = await api.getPersonas();
      setPersonas(data);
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
                  <PersonaBadge
                    key={persona.id}
                    persona={persona}
                    onClick={() => setSelectedPersona(persona)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <Chat
            persona={selectedPersona}
            onBack={() => setSelectedPersona(null)}
          />
        )}
      </main>
    </div>
  );
}
