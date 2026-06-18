import React from 'react';
import { AppState } from '../types';
import { Download, RefreshCw, Camera, Sparkles } from 'lucide-react';

interface Props {
  state: AppState;
}

export default function RightPanel({ state }: Props) {
  const handleDownload = (imgUrl: string, idx: number) => {
    const link = document.createElement('a');
    link.href = imgUrl;
    link.download = `nanobanana-result-${idx + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasResults = state.generatedImages.length > 0;

  return (
    <div className="p-6 flex flex-col h-full bg-[#F1F5F9]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">결과 미리보기</h2>
        {hasResults && (
           <button 
             onClick={() => window.location.reload()}
             className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm text-slate-400 hover:text-blue-500 transition"
             title="새로고침"
           >
             <RefreshCw className="w-4 h-4" />
           </button>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 overflow-hidden relative">
        {!hasResults && !state.isGeneratingImage && (
          <div className="flex flex-col items-center gap-3 text-slate-400">
             <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-slate-200 bg-white shadow-sm">
               <Camera className="w-8 h-8 text-slate-300" />
             </div>
             <p className="text-sm font-bold text-slate-500">이미지 생성 대기 중...</p>
             <p className="text-[11px] text-center max-w-[200px] text-slate-400">왼쪽에서 설정을 마친 후 제너레이트 버튼을 눌러주세요.</p>
          </div>
        )}

        {state.isGeneratingImage && (
           <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
              <div className="flex flex-col items-center gap-4">
                 <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin shadow-lg" />
                 <p className="text-blue-600 font-bold text-sm tracking-widest animate-pulse uppercase">Generating AI Magic...</p>
              </div>
           </div>
        )}

        {hasResults && (
          <div className="absolute inset-0 p-4 w-full h-full">
            <div className={`grid gap-4 w-full h-full ${state.generatedImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {state.generatedImages.map((img, idx) => (
                <div key={idx} className="relative group/item rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200 flex items-center justify-center">
                  <img 
                    src={img} 
                    alt={`Generated ${idx}`} 
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/0 opacity-0 group-hover/item:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleDownload(img, idx)}
                        className="p-2 bg-white text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg shadow-lg font-bold transition-colors flex items-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        <span className="text-xs">다운로드</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-800 p-3 text-white shadow-md">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-green-400"></div>
          <span className="text-[11px] font-medium">NanoBanana AI 엔진 활성화됨</span>
        </div>
        <div className="flex items-center gap-1 opacity-70">
           <Sparkles className="w-3 h-3 text-yellow-400" />
           <span className="text-[10px] font-bold">PRO MODE</span>
        </div>
      </div>
    </div>
  );
}
