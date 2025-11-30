import React, { useRef, useEffect, useState } from 'react';
import { XIcon, RefreshCcwIcon, MusicIcon, SparklesIcon } from './Icons';

type Stage = 'IDLE' | 'RECORDING' | 'PREVIEW';

interface CameraRecorderProps {
  onClose: () => void;
  onNext: () => void;
}

export const CameraRecorder: React.FC<CameraRecorderProps> = ({ onClose, onNext }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [stage, setStage] = useState<Stage>('IDLE');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let stream: MediaStream | null = null;
    const initCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', aspectRatio: 9/16 }, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Camera access denied:", err);
        setHasPermission(false);
      }
    };
    initCamera();
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    let interval: number;
    if (stage === 'RECORDING') {
      interval = window.setInterval(() => {
        setProgress(p => {
            if (p >= 100) {
                setStage('PREVIEW');
                return 100;
            }
            return p + 0.5;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [stage]);

  const handleRecordClick = () => {
    if (stage === 'IDLE') {
        setStage('RECORDING');
    } else if (stage === 'RECORDING') {
        setStage('PREVIEW');
    }
  };

  const handleBack = () => {
    setProgress(0);
    setStage('IDLE');
  }

  if (hasPermission === false) {
    return (
      <div className="h-full w-full bg-black flex flex-col items-center justify-center text-center p-6">
        <p className="text-gray-400 mb-4">Acesso à câmera necessário para criar Loopis.</p>
        <button onClick={onClose} className="text-cyan-500 font-bold">Voltar</button>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]" />

      {stage !== 'PREVIEW' && (
        <div className="absolute top-0 left-0 w-full p-4 pt-12 flex justify-between items-start z-10 bg-gradient-to-b from-black/50 to-transparent">
            <button onClick={onClose} className="text-white drop-shadow-lg"><XIcon className="w-8 h-8" /></button>
            <div className="flex flex-col gap-4 items-center">
                <button className="flex flex-col items-center gap-1 text-white drop-shadow-md"><RefreshCcwIcon className="w-6 h-6" /><span className="text-[10px]">Virar</span></button>
                <button className="flex flex-col items-center gap-1 text-white drop-shadow-md"><SparklesIcon className="w-6 h-6" /><span className="text-[10px]">Efeitos</span></button>
            </div>
        </div>
      )}
      
      {stage !== 'PREVIEW' && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/30 backdrop-blur-sm px-4 py-1.5 rounded-full text-white text-xs font-semibold z-10 cursor-pointer">
            <MusicIcon className="w-3 h-3" />
            <span>Adicionar som</span>
        </div>
      )}
      
      {/* Recording/Preview Controls */}
      <div className="absolute bottom-0 left-0 w-full p-8 pb-12 flex justify-center items-center gap-8 bg-gradient-to-t from-black/50 to-transparent">
        {stage === 'PREVIEW' ? (
            <>
                <button onClick={handleBack} className="bg-gray-700 text-white font-semibold px-6 py-3 rounded-full">Voltar</button>
                <button onClick={onNext} className="bg-red-500 text-white font-semibold px-6 py-3 rounded-full">Próximo</button>
            </>
        ) : (
            <>
                <div className="flex-1 text-center"><div className="w-8 h-8 rounded-md bg-white/20 border border-white/40 mx-auto mb-1"></div><span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Efeitos</span></div>
                <button onClick={handleRecordClick} className={`relative w-20 h-20 rounded-full border-4 border-white/60 flex items-center justify-center transition-all duration-200 ${stage === 'RECORDING' ? 'scale-110' : ''}`}>
                    <div className={`rounded-full bg-red-500 transition-all duration-200 ${stage === 'RECORDING' ? 'w-8 h-8 rounded-sm' : 'w-16 h-16'}`} />
                    {stage === 'RECORDING' && (
                        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                            <circle cx="50%" cy="50%" r="36" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="226" strokeDashoffset={226 - (226 * progress) / 100} className="transition-all duration-75 ease-linear"/>
                        </svg>
                    )}
                </button>
                <div className="flex-1 text-center"><div className="w-8 h-8 rounded-md bg-white/20 border border-white/40 mx-auto mb-1"></div><span className="text-[10px] font-bold text-white shadow-black drop-shadow-md">Upload</span></div>
            </>
        )}
      </div>
    </div>
  );
};