import React, { useRef, useEffect, useState } from 'react';
import { VideoData } from '../types';
import { HeartIcon, MessageCircleIcon, Share2Icon, MusicIcon, SparklesIcon } from './Icons';
import { CommentsSheet } from './CommentsSheet';
import { generateVideoAnalysis } from '../services/geminiService';

interface VideoCardProps {
  video: VideoData;
  isActive: boolean;
  isLiked: boolean;
  isFollowing: boolean;
  onToggleLike: (videoId: string) => void;
  onToggleFollow: (username: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, isActive, isLiked, isFollowing, onToggleLike, onToggleFollow }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      }, 150);
      return () => clearTimeout(timer);
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleLike = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onToggleLike(video.id);
    if (!isLiked) {
      triggerHeartAnimation();
    }
  };

  const triggerHeartAnimation = () => {
    setShowHeartAnimation(true);
    setTimeout(() => setShowHeartAnimation(false), 800);
  };

  const handleDoubleTap = (e: React.MouseEvent) => {
    if (e.detail === 2) {
      if (!isLiked) handleLike();
      else triggerHeartAnimation();
    } else {
      togglePlay();
    }
  };
  
  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(videoRef.current) {
        videoRef.current.muted = !isMuted;
        setIsMuted(!isMuted);
    }
  }

  const handleAnalyze = async (e: React.MouseEvent) => {
      e.stopPropagation();
      setAiAnalysis("Analisando...");
      const result = await generateVideoAnalysis(video.description);
      setAiAnalysis(result);
      setTimeout(() => setAiAnalysis(null), 5000);
  }

  return (
    <div className="relative w-full h-screen snap-start bg-black overflow-hidden flex justify-center">
      <video
        ref={videoRef}
        src={video.url}
        className="h-full w-full object-cover"
        loop
        playsInline
        webkit-playsinline="true"
        muted={isMuted}
        onClick={handleDoubleTap}
      />

      {showHeartAnimation && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-bounce-in">
          <HeartIcon filled className="w-24 h-24 text-red-500 drop-shadow-xl" />
        </div>
      )}
      
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/40 rounded-full p-4">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
               <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}
      
      <button 
        onClick={toggleMute}
        className="absolute top-20 right-4 bg-black/20 p-2 rounded-full backdrop-blur-md z-20"
      >
        {isMuted ? (
             <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
        ) : (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
        )}
      </button>

      <div className="absolute right-2 bottom-20 flex flex-col items-center gap-6 z-20 pb-4">
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            <img src={video.avatar} alt="User" className="w-10 h-10 rounded-full border border-white" />
            <button 
              onClick={() => onToggleFollow(video.username)}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold transition-transform hover:scale-110"
            >
             {isFollowing ? 
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                : '+'
              }
            </button>
          </div>
        </div>

        <button onClick={handleLike} className="flex flex-col items-center gap-1">
          <div className={`p-2 rounded-full transition-all ${isLiked ? 'scale-110' : ''}`}>
             <HeartIcon filled={isLiked} className={`w-8 h-8 drop-shadow-md transition-colors ${isLiked ? 'text-red-500' : 'text-white'}`} />
          </div>
          <span className="text-xs font-semibold drop-shadow-md">{video.likes}</span>
        </button>

        <button onClick={() => setShowComments(true)} className="flex flex-col items-center gap-1">
          <MessageCircleIcon className="w-8 h-8 text-white drop-shadow-md" />
          <span className="text-xs font-semibold drop-shadow-md">{video.comments}</span>
        </button>

        <button onClick={handleAnalyze} className="flex flex-col items-center gap-1 group">
          <div className="p-2 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-full animate-pulse group-hover:animate-none">
            <SparklesIcon className="w-6 h-6 text-white" />
          </div>
          <span className="text-xs font-semibold drop-shadow-md">AI Vibes</span>
        </button>

        <button className="flex flex-col items-center gap-1">
          <Share2Icon className="w-8 h-8 text-white drop-shadow-md" />
          <span className="text-xs font-semibold drop-shadow-md">{video.shares}</span>
        </button>
        
        <div className="mt-4 animate-spin-slow">
            <div className="w-10 h-10 rounded-full bg-gray-900 border-4 border-gray-800 flex items-center justify-center">
                 <img src={video.avatar} className="w-6 h-6 rounded-full" />
            </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-0 w-full pl-4 pr-20 pb-16 bg-gradient-to-t from-black/60 to-transparent pt-20 z-10 pointer-events-none">
        <h3 className="font-bold text-lg drop-shadow-md mb-1 pointer-events-auto cursor-pointer">@{video.username}</h3>
        <p className="text-sm drop-shadow-md mb-2 leading-tight pointer-events-auto">{video.description} <span className="font-bold">{video.tags.map(t => `#${t}`).join(' ')}</span></p>
        <div className="flex items-center gap-2 pointer-events-auto">
          <MusicIcon className="w-4 h-4 animate-bounce" />
          <div className="overflow-hidden w-32">
             <p className="text-sm whitespace-nowrap animate-marquee">{video.songName} - {video.username} Original Sound</p>
          </div>
        </div>
      </div>
      
      {aiAnalysis && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/80 backdrop-blur-md p-4 rounded-xl border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.5)] z-50 text-center animate-fade-in max-w-[80%]">
              <SparklesIcon className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-white font-medium">{aiAnalysis}</p>
          </div>
      )}

      <CommentsSheet isOpen={showComments} onClose={() => setShowComments(false)} video={video} />
    </div>
  );
};