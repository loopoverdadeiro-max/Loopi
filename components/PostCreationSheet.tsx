import React, { useState } from 'react';

interface PostCreationSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onPost: (description: string, tags: string[]) => void;
}

export const PostCreationSheet: React.FC<PostCreationSheetProps> = ({ isOpen, onClose, onPost }) => {
  const [description, setDescription] = useState('');

  const handlePost = () => {
    // Basic tag extraction, splits by space and finds words with #
    const tags = description.split(' ').filter(word => word.startsWith('#')).map(tag => tag.substring(1));
    const cleanDescription = description.split(' ').filter(word => !word.startsWith('#')).join(' ');
    onPost(cleanDescription, tags);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1a1a1a] rounded-t-2xl h-[85vh] flex flex-col shadow-2xl animate-slide-up border-t border-gray-800">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-800">
          <button onClick={onClose} className="text-gray-400 hover:text-white">Voltar</button>
          <h3 className="font-bold text-sm">Novo Loopi</h3>
          <div className="w-16"></div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-4 gap-4">
            {/* Description & Thumbnail */}
            <div className="flex gap-3">
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    placeholder="Descreva seu vídeo... use #hashtags"
                    className="flex-1 bg-gray-800 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                />
                <div className="w-24 h-32 rounded-md bg-gray-900 overflow-hidden flex-shrink-0">
                    {/* Placeholder for video thumbnail */}
                    <img src="https://img.pexels.com/videos/8245229/pictures/preview.jpg" className="w-full h-full object-cover" />
                </div>
            </div>

            {/* Options */}
            <div className="space-y-2">
                <button className="w-full flex justify-between items-center p-3 bg-gray-800 rounded-md text-left">
                    <span className="text-sm">Quem pode assistir</span>
                    <span className="text-xs text-gray-400">Todos ▼</span>
                </button>
                <button className="w-full flex justify-between items-center p-3 bg-gray-800 rounded-md text-left">
                    <span className="text-sm">Permitir comentários</span>
                    <div className="w-10 h-5 bg-green-500 rounded-full p-0.5 flex items-center justify-end"><div className="w-4 h-4 bg-white rounded-full"></div></div>
                </button>
            </div>

            <div className="flex-1"></div>

            {/* Post Button */}
            <button
                onClick={handlePost}
                className="w-full bg-red-600 text-white font-bold py-3 rounded-md hover:bg-red-700 transition"
            >
                Publicar
            </button>
        </div>
      </div>
    </div>
  );
};