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
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-300/10 rounded-full blur-3xl"></div>
      </div>

      <header className="relative glass border-b border-white/30 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-purple-600 via-indigo-600 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-purple-500/30 animate-pulse-slow">
              BB
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient">
                Bhabna Bondhu
              </h1>
              <p className="text-xs text-gray-600 font-medium">
                Learn from History&apos;s Great Minds
              </p>
            </div>
          </div>
          <Link
            href="/teacher"
            className="btn-primary px-5 py-2.5 text-white rounded-xl text-sm font-semibold shadow-lg"
          >
            Teacher Panel
          </Link>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!selectedPersona ? (
          <div className="space-y-8 animate-fade-in">
            <div className="glass rounded-3xl shadow-xl p-6 border border-white/50">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-800">
                  Learning Settings
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    📚 Grade Level
                  </label>
                  <div className="flex gap-2">
                    {[6, 7, 8, 9, 10].map((grade) => (
                      <button
                        key={grade}
                        onClick={() => setGradeLevel(grade)}
                        className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 ${
                          gradeLevel === grade
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/30 scale-105'
                            : 'bg-white/80 text-gray-600 hover:bg-white hover:shadow-md border border-gray-200'
                        }`}
                      >
                        {grade}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    💬 Conversation Mode
                  </label>
                  <div className="flex gap-2">
                    {([
                      { key: 'explain', icon: '📖', label: 'Explain' },
                      { key: 'debate', icon: '⚖️', label: 'Debate' },
                      { key: 'explore', icon: '🔍', label: 'Explore' }
                    ] as const).map((m) => (
                      <button
                        key={m.key}
                        onClick={() => setMode(m.key)}
                        className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                          mode === m.key
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/30 scale-105'
                            : 'bg-white/80 text-gray-600 hover:bg-white hover:shadow-md border border-gray-200'
                        }`}
                      >
                        <span>{m.icon}</span>
                        <span className="hidden sm:inline">{m.label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-3 text-center">
                    {mode === 'explain' && '📖 Get clear explanations with historical context'}
                    {mode === 'debate' && '⚖️ Engage in thoughtful debate and discussion'}
                    {mode === 'explore' && '🔍 Free-form exploration of ideas'}
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-3xl font-bold text-white drop-shadow-lg">
                  Choose Your Mentor
                </h2>
                <span className="px-4 py-1.5 bg-white/20 backdrop-blur-sm text-white text-sm font-bold rounded-full border border-white/30">
                  {personas.length} thinkers
                </span>
              </div>
              
              {loading ? (
                <div className="text-center py-20">
                  <div className="inline-block w-16 h-16 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-white/30"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-t-white animate-spin"></div>
                  </div>
                  <p className="mt-6 text-white font-medium text-lg">Loading great minds...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {personas.map((persona, idx) => (
                    <div key={persona.id} className="animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                      <PersonaBadge
                        persona={persona}
                        onClick={() => setSelectedPersona(persona)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="animate-scale-in">
            <Chat
              persona={selectedPersona}
              onBack={() => setSelectedPersona(null)}
              gradeLevel={gradeLevel}
              mode={mode}
            />
          </div>
        )}
      </main>
    </div>
  );
}
