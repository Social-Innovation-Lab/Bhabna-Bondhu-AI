"use client";

import { useState, useEffect } from "react";
import { Persona, api } from "@/lib/api";
import Chat from "@/components/Chat";
import PersonaBadge from "@/components/PersonaBadge";
import Link from "next/link";

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [gradeLevel, setGradeLevel] = useState<number>(8);
  const [mode, setMode] = useState<'explain' | 'debate' | 'explore'>('explain');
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
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Bhabna Bondhu
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Chat with classic thinkers and explore ideas
            </p>
          </div>
          <Link
            href="/teacher"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
          >
            Teacher Panel
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!selectedPersona ? (
          <div>
            <div className="mb-8 bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Learning Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade Level
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {[6, 7, 8, 9, 10].map((grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Conversation Mode
                  </label>
                  <div className="flex gap-2">
                    {(['explain', 'debate', 'explore'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`flex-1 px-4 py-2 rounded-md transition-colors ${
                          mode === m
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {m.charAt(0).toUpperCase() + m.slice(1)}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {mode === 'explain' && 'Persona explains concepts with context'}
                    {mode === 'debate' && 'Engage in respectful debate with context'}
                    {mode === 'explore' && 'Free exploration without additional context'}
                  </p>
                </div>
              </div>
            </div>
            
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Choose a Persona to Chat With
            </h2>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
                <p className="mt-4 text-gray-600">Loading personas...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
            gradeLevel={gradeLevel}
            mode={mode}
          />
        )}
      </main>
    </div>
  );
}
