import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { CameraIcon, LinkIcon, XIcon } from './Icons';

interface EditProfileSheetProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (newProfile: UserProfile) => void;
}

export const EditProfileSheet: React.FC<EditProfileSheetProps> = ({ isOpen, onClose, profile, onSave }) => {
  const [name, setName] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [link, setLink] = useState(profile.link || '');
  const [avatar, setAvatar] = useState(profile.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(profile.username);
      setBio(profile.bio);
      setLink(profile.link || '');
      setAvatar(profile.avatar);
    }
  }, [isOpen, profile]);

  const handleSave = () => {
    onSave({
      ...profile,
      username: name,
      bio,
      link,
      avatar,
    });
    onClose();
  };

  const handleAvatarChange = () => {
    // Trigger the hidden file input
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Set the avatar state to the base64 data URL
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  const canHaveLink = profile.followers >= 2000;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1a1a1a] rounded-t-2xl h-[75vh] flex flex-col shadow-2xl animate-slide-up border-t border-gray-800">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-800">
          <button onClick={onClose} className="text-gray-400 hover:text-white">Cancelar</button>
          <h3 className="font-bold text-sm">Editar Perfil</h3>
          <button onClick={handleSave} className="font-bold text-cyan-500 hover:text-cyan-400">Salvar</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Hidden file input */}
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            className="hidden"
          />

          {/* Avatar */}
          <div className="flex flex-col items-center">
            <div className="relative w-24 h-24">
              <img src={avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              <button 
                onClick={handleAvatarChange}
                className="absolute -bottom-1 -right-1 bg-cyan-500 p-1.5 rounded-full border-2 border-[#1a1a1a]"
              >
                <CameraIcon className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-400">Nome de usuário</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-800 text-white rounded-md px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full bg-gray-800 text-white rounded-md px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
              />
            </div>
            <div className={`transition-opacity ${!canHaveLink ? 'opacity-50' : ''}`}>
              <label className="text-xs text-gray-400 flex items-center gap-1.5">
                <LinkIcon className="w-3 h-3" />
                Link
              </label>
              <input
                type="text"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                disabled={!canHaveLink}
                placeholder={canHaveLink ? "Adicionar seu site" : "Disponível com 2.000 seguidores"}
                className="w-full bg-gray-800 text-white rounded-md px-3 py-2 mt-1 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};