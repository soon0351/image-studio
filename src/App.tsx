import { useState } from 'react';
import LeftPanel from './components/LeftPanel';
import MiddlePanel from './components/MiddlePanel';
import RightPanel from './components/RightPanel';
import { AppState, FeatureType } from './types';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<AppState>({
    idea: '',
    aiPrompt: '',
    images: [],
    selectedFeature: 'generate',
    targetAge: 30,
    aspectRatio: '1:1',
    generateCount: 1,
    isGeneratingIdea: false,
    isGeneratingImage: false,
    generatedImages: [],
  });

  const updateState = (updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const handleReset = () => {
    setState({
      idea: '',
      aiPrompt: '',
      images: [],
      selectedFeature: 'generate',
      targetAge: 30,
      aspectRatio: '1:1',
      generateCount: 1,
      isGeneratingIdea: false,
      isGeneratingImage: false,
      generatedImages: [],
    });
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 font-sans flex flex-col h-screen">
      <header className="border-b border-slate-200 bg-white px-6 py-4 flex items-center gap-2 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center text-slate-900 font-bold">
          NB
        </div>
        <h1 className="text-lg font-bold tracking-tight text-slate-900 uppercase">나노바나나 Image Studio</h1>
      </header>
      
      <main className="flex-1 overflow-hidden flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <section className="h-full overflow-y-auto lg:w-[320px] bg-white shrink-0">
          <LeftPanel state={state} updateState={updateState} />
        </section>
        <section className="h-full overflow-y-auto lg:w-[400px] bg-[#F8FAFC] shrink-0">
          <MiddlePanel state={state} updateState={updateState} onReset={handleReset} />
        </section>
        <section className="h-full overflow-y-auto flex-1 bg-[#F1F5F9]">
          <RightPanel state={state} />
        </section>
      </main>
    </div>
  );
}
