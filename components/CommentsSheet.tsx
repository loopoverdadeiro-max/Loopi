import React, { useState, useEffect } from 'react';
import { Comment, VideoData } from '../types';
import { generateAIComment } from '../services/geminiService';
import { SparklesIcon } from './Icons';

interface CommentsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  video: VideoData;
}

export const CommentsSheet: React.FC<CommentsSheetProps> = ({ isOpen, onClose, video }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);

  // Initialize fake comments
  useEffect(() => {
    if (isOpen) {
      setComments([
        { id: '1', username: 'pedro_sk8', text: 'Mano, que irado! 🔥', timestamp: '2m', likes: 12 },
        { id: '2', username: 'ana.vibe', text: 'Eu amei demais 😍', timestamp: '5m', likes: 8 },
        { id: '3', username: 'gamer_br', text: 'Faz parte 2?', timestamp: '10m', likes: 45 },
      ]);
    }
  }, [isOpen, video.id]);

  const handleSend = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: Date.now().toString(),
      username: 'voce_loopi',
      text: newComment,
      timestamp: 'Agora',
      likes: 0,
    };
    setComments([comment, ...comments]);
    setNewComment('');
  };

  const handleMagicComment = async () => {
    setLoadingAI(true);
    const aiText = await generateAIComment(video.description, video.tags);
    setNewComment(aiText);
    setLoadingAI(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1a1a1a] rounded-t-2xl h-[60vh] flex flex-col shadow-2xl animate-slide-up border-t border-gray-800">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-800">
          <h3 className="font-bold text-sm text-center w-full">Comentários ({video.comments})</h3>
          <button onClick={onClose} className="absolute right-4 text-gray-400 hover:text-white">✕</button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-600 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs font-semibold">{comment.username}</span>
                  <span className="text-gray-600 text-xs">{comment.timestamp}</span>
                </div>
                <p className="text-sm text-gray-200 mt-1">{comment.text}</p>
              </div>
              <div className="flex flex-col items-center gap-1 text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                <span className="text-xs">{comment.likes}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800 flex items-center gap-2 bg-[#121212]">
          <input 
            type="text" 
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Adicionar comentário..." 
            className="flex-1 bg-gray-800 text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          
          <button 
            onClick={handleMagicComment}
            disabled={loadingAI}
            className={`p-2 rounded-full ${loadingAI ? 'animate-pulse bg-cyan-900' : 'bg-gradient-to-tr from-purple-500 to-cyan-500 text-white'}`}
          >
            <SparklesIcon className="w-5 h-5" />
          </button>

          <button 
            onClick={handleSend}
            className="text-cyan-500 font-semibold text-sm px-2"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
};