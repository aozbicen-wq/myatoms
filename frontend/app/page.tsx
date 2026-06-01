'use client';
import { useState, useEffect } from 'react';

interface Project {
  id: number;
  prompt: string;
  code: string;
  created_at: string;
}

const agents = [
  { id: 1, name: 'Team Leader', icon: '👑', desc: 'Projeyi analiz ediyor' },
  { id: 2, name: 'Architect', icon: '🏗️', desc: 'Mimari tasarlıyor' },
  { id: 3, name: 'Engineer', icon: '💻', desc: 'Kod yazıyor' },
  { id: 4, name: 'SEO Agent', icon: '🔍', desc: 'SEO optimize ediyor' },
];

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAgent, setActiveAgent] = useState(-1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data.projects || []);
    } catch (e) {
      console.log('Hata');
    }
  };

  const handleBuild = async () => {
    if (!prompt || loading) return;
    setLoading(true);
    setSelected(null);

    for (let i = 0; i < agents.length; i++) {
      setActiveAgent(i);
      await new Promise(r => setTimeout(r, 800));
    }

    try {
      const res = await fetch('/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setPrompt('');
      await loadProjects();
    } catch (e) {
      console.log('Hata');
    }

    setLoading(false);
    setActiveAgent(-1);
  };

  const downloadProject = (code: string, name: string) => {
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/html;charset=utf-8,${encodeURIComponent(code)}`);
    element.setAttribute('download', 'uygulama.html');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-white flex">
      <div className="w-64 bg-[#1a1d2e] border-r border-gray-800 flex flex-col p-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-blue-400">⚡ MyAtoms</h1>
          <p className="text-xs text-gray-500 mt-1">AI App Builder</p>
        </div>

        <p className="text-xs text-gray-500 uppercase mb-2">Projeler ({projects.length})</p>
        <div className="flex-1 overflow-y-auto space-y-2">
          {projects.length === 0 && <p className="text-gray-600 text-sm">Henuz proje yok</p>}
          {projects.map(p => (
            <div key={p.id} onClick={() => setSelected(p)} className={`cursor-pointer p-3 rounded-xl text-sm transition ${selected?.id === p.id ? 'bg-blue-600' : 'bg-[#252840] hover:bg-[#2e3150]'}`}>
              <p className="font-medium truncate">{p.prompt}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(p.created_at).toLocaleDateString('tr-TR')}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col p-8">
        <div className="grid grid-cols-4 gap-4 mb-8">
          {agents.map((a, i) => (
            <div key={a.id} className={`p-4 rounded-xl border transition ${activeAgent === i ? 'border-blue-500 bg-blue-500/10 animate-pulse' : 'border-gray-800 bg-[#1a1d2e]'}`}>
              <div className="text-2xl mb-1">{a.icon}</div>
              <div className="text-sm font-medium">{a.name}</div>
              <div className="text-xs text-gray-500">{activeAgent === i ? a.desc : 'Bekliyor'}</div>
            </div>
          ))}
        </div>

        <div className="bg-[#1a1d2e] rounded-2xl p-6 mb-6 border border-gray-800">
          <textarea className="w-full bg-[#0f1117] text-white rounded-xl p-4 text-lg resize-none outline-none border border-gray-700 focus:border-blue-500 transition" rows={3} placeholder="Ne insa etmek istiyorsun?" value={prompt} onChange={e => setPrompt(e.target.value)} disabled={loading} />
          <button onClick={handleBuild} disabled={loading || !prompt} className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-bold py-4 rounded-xl text-lg transition">
            {loading ? agents[activeAgent]?.name + ' calisiyor...' : '🚀 Insa Et'}
          </button>
        </div>

        {selected && (
          <div className="flex-1 bg-[#1a1d2e] rounded-2xl border border-gray-800 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <span className="font-medium truncate">{selected.prompt}</span>
              <button onClick={() => downloadProject(selected.code, selected.prompt)} className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-lg transition">Indir</button>
            </div>
            <iframe srcDoc={selected.code} className="flex-1 bg-white" title="preview" />
          </div>
        )}
      </div>
    </div>
  );
}