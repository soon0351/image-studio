import React, { useCallback, useState } from 'react';
import { AppState } from '../types';
import { UploadCloud, X, Wand2, Loader2, ImagePlus } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
}

export default function LeftPanel({ state, updateState }: Props) {
  const [isDragging, setIsDragging] = useState(false);

  const handleGeneratePrompt = async () => {
    if (!state.idea) return;
    
    updateState({ isGeneratingIdea: true });
    try {
      const response = await fetch('/api/prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: state.idea }),
      });
      const data = await response.json();
      if (data.prompt) {
        updateState({ aiPrompt: data.prompt });
      }
    } catch (e) {
      console.error(e);
      alert('AI 프롬프트 생성에 실패했습니다.');
    } finally {
      updateState({ isGeneratingIdea: false });
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const filesList = e.dataTransfer.files;
    const files: File[] = [];
    for (let i = 0; i < filesList.length; i++) {
        const f = filesList[i];
        if (f.type.startsWith('image/')) {
            files.push(f);
        }
    }
    processFiles(files);
  }, [state.images]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesList = e.target.files;
      const files: File[] = [];
      for (let i = 0; i < filesList.length; i++) {
          const f = filesList[i];
          if (f.type.startsWith('image/')) {
              files.push(f);
          }
      }
      processFiles(files);
    }
  };

  const processFiles = (files: File[]) => {
    const remainingSlots = 3 - state.images.length;
    const filesToMerge = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      alert('최대 3장의 이미지만 업로드 가능합니다.');
    }

    filesToMerge.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result && typeof e.target.result === 'string') {
          updateState({ images: [...state.images, e.target.result] });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newImages = [...state.images];
    newImages.splice(index, 1);
    updateState({ images: newImages });
  };

  return (
    <div className="p-5 flex flex-col gap-6 h-full border-none bg-white">
      <div>
        
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">아이디어 스케치</label>
          <textarea
            className="w-full h-24 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-blue-500 focus:outline-none resize-none transition-colors"
            placeholder="어떤 이미지를 만들고 싶으신가요? (예: 귀여운 고양이가 우주선에 있는 모습)"
            value={state.idea}
            onChange={(e) => updateState({ idea: e.target.value })}
          />
          <button
            onClick={handleGeneratePrompt}
            disabled={state.isGeneratingIdea || !state.idea}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-800 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-50 disabled:hover:bg-slate-800"
          >
            {state.isGeneratingIdea ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            AI 프롬프트 자동 변환
          </button>
        </div>
      </div>

      <div className="rounded-lg bg-blue-50 p-3 flex flex-col gap-1 border border-blue-100">
        <label className="block text-[10px] font-bold uppercase text-blue-600">Generated AI Prompt (EN)</label>
        <textarea
          className="w-full h-32 bg-transparent text-xs leading-relaxed text-blue-900 italic focus:outline-none resize-none placeholder:text-blue-300"
          placeholder="여기에 영문 프롬프트가 생성됩니다. 직접 입력도 가능합니다."
          value={state.aiPrompt}
          onChange={(e) => updateState({ aiPrompt: e.target.value })}
        />
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">이미지 업로드</label>
          <span className="text-[10px] text-blue-500 font-bold">{state.images.length}/3</span>
        </div>
        
        {state.images.length < 3 && state.images.length === 0 && (
          <label
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={cn(
              "flex-1 flex flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors cursor-pointer w-full min-h-[160px]",
              isDragging ? "border-blue-400 bg-blue-50 text-blue-500" : "border-slate-200 bg-slate-50 text-slate-400 hover:border-blue-300"
            )}
          >
            <UploadCloud className="w-8 h-8 mb-2" />
            <div className="text-xs font-medium">
              <span>클릭하여 업로드</span>
            </div>
            <p className="mt-1 text-[10px] text-slate-400">JPG, PNG (최대 3장)</p>
            <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileSelect} />
          </label>
        )}

        {state.images.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {state.images.map((img, idx) => (
              <div key={idx} className="relative aspect-square group rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                <img src={img} alt={`upload-${idx}`} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 p-1 bg-slate-900/60 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {state.images.length > 0 && state.images.length < 3 && (
              <label className="aspect-square rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 hover:border-blue-300 text-slate-400 flex items-center justify-center cursor-pointer transition-colors">
                <span className="text-xl font-light">+</span>
                <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileSelect} />
              </label>
            )}
          </div>
        )}
        {(state.images.length > 0 && state.images.length < 3) && (
          <p className="mt-2 text-[10px] text-slate-400 text-center">파일을 드래그하거나 클릭하여 선택하세요.</p>
        )}
      </div>
    </div>
  );
}
