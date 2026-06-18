import React from 'react';
import { AppState, FeatureType } from '../types';
import { cn } from '../lib/utils';
import { Layers, Sparkles, UserCircle, Scissors, Trash2, Camera, Palette, Clock, RefreshCcw, Loader2 } from 'lucide-react';

interface Props {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  onReset: () => void;
}

const features: { id: FeatureType; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'generate', label: '이미지 합성/생성', desc: '새로운 이미지 또는 자연스러운 결합', icon: <Layers className="w-4 h-4" /> },
  { id: 'restore', label: '사진복원/업스케일', desc: '고화질로 선명하게 복원', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'remove_bg', label: '배경제거/부분삭제', desc: '원하지 않는 영역 제거', icon: <Scissors className="w-4 h-4" /> },
  { id: 'poster', label: '포스터 렌더링', desc: '시네마틱 및 디자인 포스터 제작', icon: <Palette className="w-4 h-4" /> },
  { id: 'passport', label: '여권사진 변환', desc: '스튜디오 인물 사진 스타일링', icon: <Camera className="w-4 h-4" /> },
  { id: 'retouch', label: '피부보정', desc: '자연스러운 뷰티 리터칭', icon: <UserCircle className="w-4 h-4" /> },
  { id: 'style', label: '스타일 변화/채색', desc: '새로운 아트 스타일 입히기', icon: <Trash2 className="w-4 h-4" /> },
  { id: 'age', label: '인생앨범 (나이 변환)', desc: '지정한 나이에 맞게 변형', icon: <Clock className="w-4 h-4" /> },
];

const ratios = ['1:1', '16:9', '9:16', '4:3', '3:4'] as const;

export default function MiddlePanel({ state, updateState, onReset }: Props) {
  const isReadyToGenerate = state.aiPrompt.length > 0 || state.images.length > 0;

  const handleGenerate = async () => {
    if (!isReadyToGenerate) return;
    
    updateState({ isGeneratingImage: true, generatedImages: [] });
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: state.aiPrompt,
          images: state.images,
          feature: state.selectedFeature,
          targetAge: state.targetAge,
          aspectRatio: state.aspectRatio,
          generateCount: state.generateCount
        }),
      });
      const data = await response.json();
      if (data.images) {
        updateState({ generatedImages: data.images });
      } else if (data.error) {
        alert('생성 에러: ' + data.error);
      }
    } catch (e) {
      console.error(e);
      alert('이미지 생성에 실패했습니다.');
    } finally {
      updateState({ isGeneratingImage: false });
    }
  };

  return (
    <div className="p-5 flex flex-col h-full overflow-y-auto">
      <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">기능 선택</h2>

      <div className="space-y-6 flex-1">
        {/* Features Select */}
        <div className="grid grid-cols-1 gap-2">
          {features.map(feat => (
            <button
              key={feat.id}
              onClick={() => updateState({ selectedFeature: feat.id })}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 text-left transition",
                state.selectedFeature === feat.id 
                 ? "border-blue-200 bg-blue-50 hover:bg-blue-100" 
                 : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
               <div className={cn(
                 "flex h-8 w-8 items-center justify-center rounded-full",
                 state.selectedFeature === feat.id ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-500"
               )}>
                 {feat.icon}
               </div>
               <div>
                 <div className={cn(
                   "text-sm font-bold",
                   state.selectedFeature === feat.id ? "text-blue-900" : "text-slate-700"
                 )}>{feat.label}</div>
                 <div className={cn(
                   "text-[11px]",
                   state.selectedFeature === feat.id ? "text-blue-700" : "text-slate-500"
                 )}>{feat.desc}</div>
               </div>
            </button>
          ))}
        </div>

        {state.selectedFeature === 'age' && (
          <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
             <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">목표 나이 설정</label>
             <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold">1살</span>
                <input 
                  type="range" 
                  min="1" 
                  max="100" 
                  value={state.targetAge || 30} 
                  onChange={e => updateState({ targetAge: parseInt(e.target.value) })}
                  className="w-full mx-4 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <span className="text-[10px] text-slate-400 font-bold">100살</span>
             </div>
             <div className="text-center font-bold text-blue-600 text-lg">
                {state.targetAge} Age
             </div>
          </div>
        )}

        {/* Options */}
        <div className="mt-auto pt-4 border-t border-slate-200 space-y-4">
           <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">이미지 생성 옵션</label>
           
           <div className="space-y-4">
             <div>
               <div className="mb-2 flex justify-between text-[11px] font-medium">
                 <span className="text-slate-600">비율 선택</span>
                 <span className="text-blue-500 font-bold">{state.aspectRatio}</span>
               </div>
               <div className="flex gap-1">
                 {ratios.map(r => (
                   <button
                     key={r}
                     onClick={() => updateState({ aspectRatio: r })}
                     className={cn(
                       "flex-1 rounded py-1.5 text-[10px] font-bold transition-all",
                       state.aspectRatio === r 
                        ? "border-2 border-blue-500 bg-white text-blue-600 shadow-sm" 
                        : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                     )}
                   >
                     {r}
                   </button>
                 ))}
               </div>
             </div>

             <div className="flex items-center justify-between">
               <span className="text-[11px] font-medium text-slate-600">생성 장수</span>
               <div className="flex items-center gap-3">
                  <input 
                    type="range" 
                    min="1" 
                    max="4" 
                    value={state.generateCount} 
                    onChange={e => updateState({ generateCount: parseInt(e.target.value) })}
                    className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <span className="text-sm font-bold text-slate-700 w-4 text-center">{state.generateCount}</span>
               </div>
             </div>
           </div>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button 
          onClick={onReset}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          title="초기화"
        >
          초기화
        </button>
        <button
          onClick={handleGenerate}
          disabled={!isReadyToGenerate || state.isGeneratingImage}
          className="flex-[2] rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none disabled:hover:bg-blue-600 flex items-center justify-center gap-2"
        >
          {state.isGeneratingImage ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              생성 중...
            </>
          ) : (
            <>
              제너레이트
            </>
          )}
        </button>
      </div>
    </div>
  );
}
