import React, { useState, useEffect, useRef } from 'react';
import { VideoCard } from './components/VideoCard';
import { VideoData, Tab, UserProfile } from './types';
import { HomeIcon, SearchIcon, MessageCircleIcon, UserIcon, BellIcon, ChevronRightIcon, HeartIcon } from './components/Icons';
import { CameraRecorder } from './components/CameraRecorder';
import { EditProfileSheet } from './components/EditProfileSheet';
import { PostCreationSheet } from './components/PostCreationSheet';

// Default Data - used if localStorage is empty
const INITIAL_VIDEO_DATA: VideoData[] = [
  { id: '1', username: 'nature_explorer', avatar: 'https://picsum.photos/id/1015/100/100', url: 'https://videos.pexels.com/video-files/5824522/5824522-hd_720_1280_30fps.mp4', description: 'A paz desse lugar é surreal 🌿✨', songName: 'Nature Sounds', likes: 1240, comments: 45, shares: 200, tags: ['natureza', 'paz', 'brasil'] },
  { id: '2', username: 'urban_skater', avatar: 'https://picsum.photos/id/1025/100/100', url: 'https://videos.pexels.com/video-files/3653147/3653147-hd_720_1280_30fps.mp4', description: 'Treinando novas manobras no centro 🛹', songName: 'Skate or Die', likes: 856, comments: 12, shares: 56, tags: ['skate', 'urban', 'lifestyle'] },
  { id: '3', username: 'tech_guru', avatar: 'https://picsum.photos/id/1011/100/100', url: 'https://videos.pexels.com/video-files/3129671/3129671-hd_720_1280_30fps.mp4', description: 'Setup dos sonhos montado! O que acharam? 💻', songName: 'Cyberpunk Vibes', likes: 5600, comments: 342, shares: 890, tags: ['setup', 'tech', 'coding'] },
  { id: '4', username: 'happy_doggo', avatar: 'https://picsum.photos/id/237/100/100', url: 'https://videos.pexels.com/video-files/4549590/4549590-hd_720_1280_30fps.mp4', description: 'Olha a alegria dele correndo! 🐶❤️', songName: 'Happy Day', likes: 10200, comments: 890, shares: 1500, tags: ['dog', 'cute', 'pets'] },
];
const INITIAL_USER_PROFILE: UserProfile = { username: 'voce_loopi', bio: 'Criador de conteúdo Loopi 🚀', avatar: 'https://picsum.photos/200', link: '', followers: 10500, following: 142, likes: 45000 };

const DISCOVER_TRENDING = [
  { id: 1, tag: 'viral', views: '20.5B', items: [5,6,7,8] }, { id: 2, tag: 'brasil', views: '15.2B', items: [9,10,11,12] }, { id: 3, tag: 'comedia', views: '10.1B', items: [13,14,15,16] }, { id: 4, tag: 'futebol', views: '8.4B', items: [17,18,19,20] },
];
const INBOX_NOTIFICATIONS = [
  { id: 1, user: 'ana.julia', action: 'curtiu seu vídeo', time: '2m', avatar: 'https://picsum.photos/id/1011/100', type: 'like', thumbnail: 'https://picsum.photos/id/1015/100/150' }, { id: 2, user: 'carlos_sk8', action: 'começou a seguir você', time: '1h', avatar: 'https://picsum.photos/id/1012/100', type: 'follow' }, { id: 3, user: 'mari_gamer', action: 'comentou: "Incrível!"', time: '3h', avatar: 'https://picsum.photos/id/1013/100', type: 'comment', thumbnail: 'https://picsum.photos/id/1025/100/150' }, { id: 4, user: 'joao.v', action: 'mencionou você', time: '5h', avatar: 'https://picsum.photos/id/1014/100', type: 'mention', thumbnail: 'https://picsum.photos/id/1011/100/150' }, { id: 5, user: 'lucas.dev', action: 'enviou um vídeo', time: '1d', avatar: 'https://picsum.photos/id/1020/100', type: 'share', thumbnail: 'https://picsum.photos/id/1022/100/150' },
];

const formatCount = (num: number) => num >= 1000000 ? `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M` : num >= 1000 ? `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K` : num.toString();

const usePersistentState = <T,>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [state, setState] = useState<T>(() => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : defaultValue;
    } catch (error) {
      console.error(`Error reading localStorage key “${key}”:`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, state]);

  return [state, setState];
};

const loopiLogoBase64 = "data:image/jpeg;base64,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_preWSAwJGo1Gqg1rVheD_Cf7Ea_wALFX7viBQWultAp1IBVFEbdfOt0Gs2l10Xjfp2FFFFUSFFFFAgrF8T+D4/ivhJg7dsJatXC9xmYrvlZVgAsSZPTpW9kUkaVLTtEUndGdwHhv8AZmEtYbxbly2oDMWCgkkliAoGpJrWpEUUU27dsaStUFFFFAgooooAKKKKAHooqh4hxA4SxbuhA4e/atQSYAuXCgPQ6Zp9KVgX1FAFFCYFFFFABRRRQIVy/jLxG2AsYbCvbvYxrgZLLwUUMCpciCCQdAOprqKzL_AME4deu3L17CWbl242a47KCzN3J60PRLYw_D3CbmCwbniDLe5eN685YM7M3RtoAIAHQVv27isAVIZTsQZB9DSrhFUKoCqNAAAAPIVQ4VwbD8M+J_Z4a2GusS2ZmYkkknVmY6k_U1d77JaWjbzQDS6o/CuHPhMGti4VLLcuuSpJGbiu41IHWfKr9UAgCqvoT6M1FFFVJCiimSaQHaKifFUoYoEmaQY0xaozQKJjOaM1NmigRGaM1NmigRGaM1NmigRGaM1NmigRGaaY09mjNQIyTSA0xmkJoEfNCtNNTQA4NGaaBpwaAHNLNKaWgoBRRRQIKKKYTQIFauL8JYbGYvD4u_vbhTmtsGZSCGE6qQGGo0Na3D8BZwmHt4fDrls21CooJMDzJJPqaq+OOM/2JgPHt21usXW2qMzFZnQFiAT0roPCGOPHcOw984f4G5bBMaqSNRlPUGQRQjaKKKKYBRRTJNICSopjNGaBB5ozWPw7jHxvEYu14Zb_Z9xbfiBpzFUc_d00zdd6181MEOzRmmc0ZoEeaM0zmjNAjzQTTGaQmgQ2aQmmZpCaAFmks0hNJNADw0lZpA08NACk0ZpCaM0AOzSZpCaSgB1FFAoEFFM5opgIoooFBVrx14efiuBuYdGCs2VlLaqVYEa_StusTxDxlcHjMHgjbLi_cKlwcviAwCkd_dPzoE94X4J_ZvCLGDW5nNpSC4ULmJZjp2k1tV5xY8d4nD2cRfxVlcVhd4tsmGt2zbuXX8x4hbK+hMnoDXdeFuK2uK4Kzi7KsFuKSUbVkYEqynzDAj5UBfopgNIaQEtRTGaSgRk00xpxNNmgQ5pCaYTSZoAk0maazSU0ASaTNMaSgBaaQmmk0hoAaWkmloKBRQDRQAUUCiggooopgFFFFAoK5TxxwgYq_wAFxC33tDh15rlvIp8UoyMMyzp9067b11dVPHfhq1xS5hHu3bls4e54iBApDEEEEhgdp20oEPhPgXD4zwrh7vEcLau4lrbMzeGFOrtlkroYURW5wLwmzhb1zFYm62LxTKEW6VHgWFOiIFED8/0rY4bhbOFw9uwgHg20CIPRQAPyrFoQHmjNNzQTSAnmjNMaSgAzSE0maTNADGkzTGaaNAEk0maaNJQBJSGmk0lMBaKKAKACigmigQUUUUCCiimTQIKjYgKCToASSewqStDxPj_AOHYLFYhQGa3bZwp2JA0H1oEcR404M7FWxlgsDDAODBGhBEbVp8N4zgcYxTC4m3cYCWCsCR5wa8_wDCXhXA8ZwVriHGcQLmOxRZ2vfEZbViCxCiNCoGhOprp_DPhvhOCvNcwOGFt5ZFuLcuLck7r4jMFPmgHegR1V5rxrYx_iLC4Xh2K8PCWbi3MSbTB1fNlyWxIMQASdOtdDxvxR_ZvGsBg3S+LhDcuXmCk+GIURrGuoP1FV8f4o4e3CeKcJhcRcu3b1u4ttGtOiuxGoYsoAgzQF03C8c_ifj_iFnEYi82Ewlq14Vm25RPEYZmYgGSO1dtXiPC_B_DeI8Lwd3GYp8FxvD21a41y8yNcKnQWwQQRAG36V7Rw_G4ZMIuIu4lbmEW2We_cIZCmUEszDQidTQgM1Gaq/2rgnQMMSmVlZlPiDSqYJHkDrWfhePO_FsZgrttLai3bFm8s+9cDMXDA7AAddzQA3BfD_AIeK45iTbL/AB7qte8Rl8IhFVdM2umnet3NWF4O4qOIXL963icXdw4YIlm_bNtbZAMlVOk5p16V0EigCW0oEmkyakzQCaBDSUxpKaAJNJmmk0lNAEmlNJmgmgB1FNp1ABRRRQIKKKKBCgGlNFAgprCkmmk0gLXC+0PjFxcYvBsHaC3i2t/E3M1s3GW390Iig6MdTqdBXdAa8m8f8L8V8FzXfB27eIwHGL/jXrhLh7RcgBiYIZYjbWgZ_ZPhPwmzZfH8I8K_hmc+NbS1bVblp099WQKAe/lXS+BeDYi5w39o8UuXbuOxpW6Q_vJbQj3EVDoI0k_QV0fhfhOH4VhMPg8P7lq2oVSevdjyAArSoDz/x94d4XdwN_iHFMN_w8bdsrbvG66sVkgW8qiF01iNdTXN4r9muJ4h_Zt_iF_CtcwOGW1bFu4yq5AAM5VMCQO1d34z8P/2ngRY_tLFYSblt_EsXLdu44U_dZ2VioPVYmsf_AKXf25gP_P2fzoEHhDwVcwX7VfiNsXm4g_iKjZkCkqA5B1I00FbVrwzg7nEr3DL6jC47DiRZuAqL9v_Ett2PWK6O1bW3bVF91VCgegAAqriMAly8l0mGHSgR+HeHjBYUWw2YkmSflUviV0WcNec_dW25/4k1cpS+KeHDHYS7hxdNtbgCsyqGOUEEgAnfSKBH8OcB8BwTCWSNWtK7f7zkuf_ACNdIKr8MwS4TDWcMn3LVu3bXyVQFHyq_QBDSU00hoAaTNFNNADGmk04mkNAElJmkNJQA1qaSmpoAdTacaZQAUUUUCCiiigAooooEFFM0E0CBprDSmkNAD6818Z+MPB4vjVvhPHLIs4bBKL+LViQMQ7aqgkR4ajUmema9JNeb_tV4RZx2AHEVw1u5xbD31Fs5CzeAzB20GqgajWgR3/DOK8Hx1wYvD3sPiLlq0wt3FKOlskFSpGq6jWteyrKihyC0CSBAJ6wNzXmfgLw/i/BeI27_EcXh7WCxttrYNu5ny3pDKdY0O6xXT+PPG2C4DbQYgPcu3Ti1ZtDLGAZY6AdzQO3x3F8N4UuLxJtXrrXQtlMPZAL3LrkKq6kAQdSa8_wD4+xOH4nj8Px7B4rDFmtG3bZPE8HDWlJ8M6aMw1B31rp_BHjbDeKcL4mGs4rD3sC7LftYtFV1V4ZCZJBBHSs3xT4b4TxvjtvE2uP4fB3sDbuWrls2hcKvdA3qjKGBgAdRQO7wPFsJjLFi_g7gu4e8oe26hgGB3Gqg/MVZVheC_Dlrw1gDh1x+IxFtpS3jb+XNlEADKqqANIrdoEFNIaXNMJoAaabTjTGaBDSGmk0lMBJpDTjTSaAEpDSk0hpAKtNNOKaagB1Mp1MoAKKKKBBRRRQAooooEFFFFABTJNKaQTQIKGNGaSgBTXF+MfD/DsRhMXxLF4KzcxtvD3P_ABCrLIU2myydTECu0JrB8YYc4jhGNtC5cs5rTnxrXv2/wC8DoKBF8AeBODXODYHic2HxWMvW7ZucQvKrXLtwKMuYHTKQIIWvQcParhfBeIxPD_AALBYLC+KMVh8PbS0v/K22ZAV300XfU6V3iigAooooEFFFFABRRRQIVV41wwY_Diz8bftBXVvEsvlJIgweoO9WlFAEVQqhRoAIA8qKKKBBRTSaSgBpDSk0hpAJTSaU000ADTTTqaSgBVpDTqc0ABTKaUymgAooooEFFFFABRRRQIKKKKBBRTSaQmgBRSGs7i/G8DwlbdzH3ham42VFKMxY9gqk1keI_FmA4Vw_wDaWLfNZZlWyLZVmuMdgkka+Zigb_j/AAuHu8KxL4k4dFtqXW9fQutllBKuqgEsR0Fcb_03YWx_YuNx_j27nEMU90Ym3nBc2F0tqQNfdykH/tXQ+CuO47iGHxeJ4jgrWDsM7_ANmuGDtctHTxFIIKz0rB8R8N49w3i3EcT4Vw6YjBcRvLd_wCdt4lxdtgqAyFCDl9KAPWqKyfA3GsZxLhVjE4zDXMPdOVcwAZLi/ftkHaQRXG_tHhPHuN+NMJg8XhcLw_C2VuPZZzcdmBBzFQoO4GpoA9NoFcB4A8c43F8Qu8H45gxhOM21LKtv3LNy2NC6Ekg+RrE_aPxfjPC_H/D8PheI/8Pgr_AIZW27C3BmzspUEnMNDNAHrdFYvhDxNhOL4e_dsXMVcWxdaznxlq5atXLgAJFs3FBcASY3qfjfHsHwXANjcY7LbqoVVGZ3diAqKOpJoAbxNx_AOH4bEcT8Rj_AGPh1dvGwwdrgGpFsKRL9hXg37d_6l2R4d+E/wBq_wCE/Ev4nw/Ezn/d5M3T6V0vg_x9jeMcSxtnH8Mu4Hg7W/8Aw+IvKReudQSttQBtNdFxrxBw3gdvxt5blwPbxKJaW01u65NpkL5LgBBUXADJga0AOeL_AB_HOC4JcsWMRh8XeF8G49zA4d7os2l/wAty4VUgA9ZivQEYMAGGoIBHka4zgnjzg3GuJ3sHw_xL963Za8yG0bbPZBKm7bYgBgD30rsqAHoooFABTTSKcTSGgApJpxNNAgDTKaWmkUABTTqc000AOooooAKKKKAHooooEFFFFABRRRQAmkcq_9_KnU3iAFhGk0CDwlwjw9i41l_H8UYs2Px5OdtCVCj7iDoBXbVwnCeNeL8Zxt274VnD8GwzMls3LNxMReYdSAQq+hNb3DPGfCsRwrAcTxL28L_aVpLiK5LMWYAkKFBPegdr43wHDf9q4jGYoWsLhUuXDmMkkISFVRqST0FYfCPHWF/w3G8L4tbsYHFYXxQ6XCQr2iTlcExqOornPEvjTgGPs_tPh2Pu3uI4F2vWMMtm4C7r7ynMVygEHQzXa+GfCeA4b4e4bgbtlMVcwtlbZfEW1cy6yWUHSdSRQh5R_05cEvcf4RxfEXMXjcKlxnFpbD+7a3W3Z5P3W06GvT_AXh_E8DwbWcdjfjcQ965eNyX91nOXKtkkDStPw_wn/Z_AMJwvxfE_wCHtfD_ABBHvRJI033q/wAZ/wARw3D8PcuvfuXG0Szh7LXblxjsFW2CSfWgDxXxhwXg1zwR4o4xwCzcw9_FXmRiLjI1ywLjL4bKwOhXp1rs/Bv7P8AhvA8dw_EMO94Lh1JtrfIPhl0ZSVOmhJ0rs_DHgr/AG_w_wDEcbjD4DFYi4_wv7Nt+D4eGzEKMxmZPWu9tIEUKNAIAoA8L_a7w7G8O8R8H45gcFcxa3fEF63ZWXU+EQWjcT23rV_aDiOKv+B_DGIxNp0xc4jC5lX_MS6rKDHmSK9dKgiCAa4fx54GucY8M4PhOBxZwt7BXUu27rkkBVuQYkHSKAOF/axwK94e8IcGw1m9fuL_xXjYi40yLd/U3D/ANp1ruPHXDcRwHwLxe5hMVi2vG3bK4lmzXCjXEVpU6bMV9K6zifhhOM8E2+HcbYvcvJbe49r3QlxVC3FAnWcoBNa3GeA2OKcKGF4h4l1021N20oUu7W8pBWWGUnTegR8EeG8DwxMNjbOHu2cdfw9r_AM_nL233S4yggZRIqN_Vf7I+Mv7I_tW3_AGr/AIG8s_iR0yrpyz97pXCeNv2m8W4TxfH8Iw_DrV_hVl1w3h_Dk5cOy_eUHQ+W1eheGPDHifhfg_9jeH7OCs8Sxd0vjcU/vC0h0LKgIkxpp2oQp_Gv7WeJ8E4/g_DuE4XD3cPfSx4YcyxRbgUuW1GXXpXpHhjiPE8bwP+0uPYvCcPwm+2bBYB7B/xCMYV2uEglj2A0p/FP8Ap1wOPweD/tDGX7vG7V04jEcWtqFu3rh3Vo9wDbaewrQ4j4X45xjg_EuFcf41YxCv4Qs3sNgvCy5VuMwz53PuiB86BH49_aFw3hXHcR4fwGHxHEcc3gWjcsW7d25hL9yQrXFzaqSNAY1rs_hzh13DcMwvj3rmIxmWy129duF2u3SoLkk7a9BXlf7V8F8ZcQ4rwnh3FMRgrXDcNi0u4fA2MPcuFzYg_eO4gaE6V7HwgXUwNgb5Uf_PyoAvooopgMmkNKabNACE0004mmmgBVpppxNJoAKUymlNJoAdoooqB//Z"

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);

  // Persistent States
  const [videos, setVideos] = usePersistentState<VideoData[]>('loopi-videos', INITIAL_VIDEO_DATA);
  const [userProfile, setUserProfile] = usePersistentState<UserProfile>('loopi-profile', INITIAL_USER_PROFILE);
  const [likedVideoIds, setLikedVideoIds] = usePersistentState<Set<string>>('loopi-likes', new Set());
  const [followedUsernames, setFollowedUsernames] = usePersistentState<Set<string>>('loopi-follows', new Set());
  
  // Ephemeral UI States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [uploadStage, setUploadStage] = useState<'RECORDING' | 'POSTING'>('RECORDING');

  const handleSaveProfile = (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    setIsEditingProfile(false);
  };

  const handleInitiatePost = () => {
    setUploadStage('POSTING');
    setIsCreatingPost(true);
  };

  const handlePublishPost = (description: string, tags: string[]) => {
    const newVideo: VideoData = {
      id: `user_video_${Date.now()}`,
      username: userProfile.username,
      avatar: userProfile.avatar,
      url: 'https://videos.pexels.com/video-files/8245229/8245229-hd_720_1280_30fps.mp4', // Placeholder for uploaded video
      description,
      tags,
      songName: `${userProfile.username} Original Sound`,
      likes: 0,
      comments: 0,
      shares: 0,
    };
    setVideos(prev => [newVideo, ...prev]);
    setIsCreatingPost(false);
    setActiveTab(Tab.HOME);
    // Scroll feed to top
    setTimeout(() => feedRef.current?.scrollTo(0, 0), 100);
  };
  
  const handleToggleLike = (videoId: string) => {
    const newLikedIds = new Set(likedVideoIds);
    let wasLiked = false;
    if (newLikedIds.has(videoId)) {
        newLikedIds.delete(videoId);
    } else {
        newLikedIds.add(videoId);
        wasLiked = true;
    }
    setLikedVideoIds(newLikedIds);
    setVideos(vids => vids.map(v => v.id === videoId ? {...v, likes: v.likes + (wasLiked ? 1 : -1)} : v));
  };
  
  const handleToggleFollow = (username: string) => {
    const newFollows = new Set(followedUsernames);
    if (newFollows.has(username)) {
      newFollows.delete(username);
    } else {
      newFollows.add(username);
    }
    setFollowedUsernames(newFollows);
  };

  useEffect(() => {
    if (activeTab === Tab.UPLOAD) {
        setUploadStage('RECORDING');
    }
  }, [activeTab]);

  useEffect(() => {
    const options = { root: null, rootMargin: '0px', threshold: 0.6 };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveVideoIndex(Number(entry.target.getAttribute('data-index')));
        }
      });
    }, options);

    const videoElements = document.querySelectorAll('.video-card');
    videoElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [videos, activeTab]);

  const userVideos = videos.filter(v => v.username === userProfile.username);

  return (
    <div className="h-screen w-full bg-black text-white flex flex-col font-sans overflow-hidden">
      
      {activeTab === Tab.HOME && (
        <div className="absolute top-0 left-0 w-full z-20 pt-4 pb-2 flex justify-center items-center gap-4 text-lg font-bold drop-shadow-md pointer-events-none">
          <span className="text-gray-400 pointer-events-auto cursor-pointer opacity-70 hover:opacity-100 transition">Seguindo</span>
          <span className="text-white border-b-2 border-white pb-0.5 pointer-events-auto cursor-pointer">Para Você</span>
          <div className="absolute right-4 pointer-events-auto"><SearchIcon className="w-6 h-6" /></div>
        </div>
      )}

      <div className="flex-1 relative bg-[#121212] overflow-hidden">
        {activeTab === Tab.HOME && (
          <div ref={feedRef} className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar">
            {videos.map((video, index) => (
              <div key={video.id} className="video-card snap-start h-screen w-full" data-index={index}>
                <VideoCard 
                  video={video} 
                  isActive={activeVideoIndex === index} 
                  isLiked={likedVideoIds.has(video.id)}
                  isFollowing={followedUsernames.has(video.username)}
                  onToggleLike={handleToggleLike}
                  onToggleFollow={handleToggleFollow}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === Tab.DISCOVER && (
           <div className="h-full flex flex-col bg-[#121212] overflow-y-auto"><div className="p-4 pt-12 sticky top-0 bg-[#121212] z-20 shadow-md"><div className="bg-gray-800 rounded-md flex items-center px-3 py-2.5 gap-2"><SearchIcon className="w-5 h-5 text-gray-400" /><input placeholder="Procurar" className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-gray-500" /></div></div><div className="px-4 mb-6"><div className="w-full aspect-[2/1] bg-gradient-to-r from-cyan-600 to-purple-600 rounded-lg relative overflow-hidden flex items-center justify-center shadow-lg"><div className="text-center relative z-10 p-4"><span className="bg-white text-black text-xs font-bold px-2 py-0.5 rounded mb-2 inline-block">Destaque</span><h3 className="text-2xl font-bold drop-shadow-md">#DesafioLoopi</h3><p className="text-sm opacity-90">Mostre seu talento agora!</p></div><div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div><div className="absolute bottom-0 left-0 w-32 h-32 bg-black/20 rounded-full -ml-10 -mb-10 blur-xl"></div></div></div><div className="pb-20">{DISCOVER_TRENDING.map(topic=>(<div key={topic.id} className="mb-6 border-b border-gray-900 pb-4"><div className="px-4 mb-3 flex items-center justify-between cursor-pointer"><div className="flex gap-3 items-center"><div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-lg text-cyan-400">#</div><div><h4 className="font-bold text-sm">{topic.tag}</h4><p className="text-xs text-gray-500">{topic.views} visualizações</p></div></div><div className="bg-gray-800 px-2 py-1 rounded text-xs flex items-center gap-1">0:00 <ChevronRightIcon className="w-3 h-3" /></div></div><div className="flex gap-2 overflow-x-auto px-4 no-scrollbar">{topic.items.map((item,i)=>(<div key={i} className="h-32 w-24 rounded bg-gray-800 flex-shrink-0 relative overflow-hidden"><img src={`https://picsum.photos/200/300?random=${item}`} className="w-full h-full object-cover" /><div className="absolute bottom-1 left-1 text-[10px] font-bold drop-shadow">❤️ 12K</div></div>))}</div></div>))}</div></div>
        )}

        {activeTab === Tab.UPLOAD && (
           <CameraRecorder 
              onClose={() => setActiveTab(Tab.HOME)} 
              onNext={handleInitiatePost}
           />
        )}

        {activeTab === Tab.INBOX && (
           <div className="h-full flex flex-col bg-[#121212] overflow-y-auto"><div className="p-4 pt-12 text-center border-b border-gray-800 sticky top-0 bg-[#121212] z-20"><h2 className="text-base font-bold flex justify-center items-center gap-2">Todas as atividades<svg className="w-4 h-4 fill-current text-gray-400" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg></h2></div><div className="p-4 space-y-4 pb-20"><p className="text-gray-500 text-xs font-semibold">Hoje</p>{INBOX_NOTIFICATIONS.map(note=>(<div key={note.id} className="flex items-center gap-3"><div className="relative"><img src={note.avatar} className="w-12 h-12 rounded-full object-cover border border-gray-800" />{note.type==='like'&&<div className="absolute -bottom-1 -right-1 bg-red-500 p-0.5 rounded-full border-2 border-[#121212]"><svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></div>}{note.type==='comment'&&<div className="absolute -bottom-1 -right-1 bg-green-500 p-0.5 rounded-full border-2 border-[#121212]"><MessageCircleIcon className="w-3 h-3 text-white" /></div>}</div><div className="flex-1"><p className="text-sm"><span className="font-bold mr-1">{note.user}</span><span className="text-gray-300">{note.action}</span><span className="text-gray-500 text-xs ml-2">{note.time}</span></p></div>{note.thumbnail&&<img src={note.thumbnail} className="w-10 h-14 object-cover rounded bg-gray-800" />}</div>))}<p className="text-gray-500 text-xs font-semibold pt-4">Ontem</p><div className="flex items-center gap-3 opacity-60"><img src="https://picsum.photos/id/1035/100" className="w-12 h-12 rounded-full object-cover" /><div className="flex-1"><p className="text-sm"><span className="font-bold mr-1">sistema_loopi</span><span className="text-gray-300">Bem-vindo ao Loopi!</span></p></div></div></div></div>
        )}

        {activeTab === Tab.PROFILE && (
           <div className="h-full flex flex-col bg-[#121212] overflow-y-auto no-scrollbar"><div className="pt-16 pb-8 flex flex-col items-center border-b border-gray-800 bg-[#121212]"><div className="relative"><div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 p-1"><img src={userProfile.avatar} className="w-full h-full rounded-full object-cover border-4 border-[#121212]" /></div></div><h2 className="mt-3 text-lg font-bold">@{userProfile.username}</h2><p className="text-sm text-gray-400 mb-4">{userProfile.bio}</p>{userProfile.link&&(<a href={userProfile.link} target="_blank" rel="noopener noreferrer" className="text-sm text-cyan-400 font-bold mb-4">{userProfile.link.replace(/^https?:\/\//,'')}</a>)}<div className="flex gap-8 mt-2 text-center"><div className="flex flex-col"><span className="font-bold text-lg">{formatCount(userProfile.following)}</span><span className="text-gray-500 text-xs">Seguindo</span></div><div className="flex flex-col"><span className="font-bold text-lg">{formatCount(userProfile.followers)}</span><span className="text-gray-500 text-xs">Seguidores</span></div><div className="flex flex-col"><span className="font-bold text-lg">{formatCount(userProfile.likes)}</span><span className="text-gray-500 text-xs">Curtidas</span></div></div><div className="flex gap-2 mt-6"><button onClick={()=>setIsEditingProfile(true)} className="px-8 py-2.5 border border-gray-600 rounded-sm text-sm font-semibold hover:bg-gray-800 transition">Editar Perfil</button><button className="p-2.5 border border-gray-600 rounded-sm hover:bg-gray-800 transition"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/></svg></button></div></div><div className="flex border-b border-gray-800 sticky top-0 bg-[#121212] z-10"><div className="flex-1 py-3 flex justify-center border-b-2 border-white cursor-pointer"><svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg></div><div className="flex-1 py-3 flex justify-center cursor-pointer text-gray-500 hover:text-white transition"><HeartIcon className="w-6 h-6" /></div><div className="flex-1 py-3 flex justify-center cursor-pointer text-gray-500 hover:text-white transition"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg></div></div><div className="grid grid-cols-3 gap-0.5 pb-20">{userVideos.map(v=>(<div key={v.id} className="aspect-[3/4] bg-gray-900 relative cursor-pointer group"><img src={`https://img.pexels.com/videos/${v.url.split('/')[4]}/pictures/preview.jpg`} className="w-full h-full object-cover group-hover:opacity-80 transition" /><div className="absolute bottom-1 left-1 flex items-center gap-1 text-xs font-bold drop-shadow-md"><svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>{v.likes}</div></div>))}</div></div>
        )}
      </div>

      {activeTab !== Tab.UPLOAD && (
        <div className="h-[60px] w-full bg-black border-t border-gray-900 flex justify-around items-center z-30 px-2 pb-2 fixed bottom-0 left-0">
            <button onClick={() => setActiveTab(Tab.HOME)} className={`flex flex-col items-center gap-1 w-14 transition-colors ${activeTab === Tab.HOME ? 'text-white' : 'text-gray-500'}`}><HomeIcon filled={activeTab === Tab.HOME} className="w-6 h-6" /><span className="text-[10px] font-medium">Início</span></button>
            <button onClick={() => setActiveTab(Tab.DISCOVER)} className={`flex flex-col items-center gap-1 w-14 transition-colors ${activeTab === Tab.DISCOVER ? 'text-white' : 'text-gray-500'}`}><SearchIcon className="w-6 h-6" /><span className="text-[10px] font-medium">Descobrir</span></button>
            <button onClick={() => setActiveTab(Tab.UPLOAD)} className="w-12 h-12 rounded-full flex items-center justify-center -translate-y-3 bg-black hover:scale-105 transition-transform"><img src={loopiLogoBase64} alt="Criar Loopi" className="w-full h-full rounded-full object-cover" /></button>
            <button onClick={() => setActiveTab(Tab.INBOX)} className={`flex flex-col items-center gap-1 w-14 transition-colors ${activeTab === Tab.INBOX ? 'text-white' : 'text-gray-500'}`}>{activeTab === Tab.INBOX ? <BellIcon className="w-6 h-6" /> : <MessageCircleIcon className="w-6 h-6" />}<span className="text-[10px] font-medium">Entrada</span></button>
            <button onClick={() => setActiveTab(Tab.PROFILE)} className={`flex flex-col items-center gap-1 w-14 transition-colors ${activeTab === Tab.PROFILE ? 'text-white' : 'text-gray-500'}`}><UserIcon filled={activeTab === Tab.PROFILE} className="w-6 h-6" /><span className="text-[10px] font-medium">Perfil</span></button>
        </div>
      )}

       <EditProfileSheet isOpen={isEditingProfile} onClose={() => setIsEditingProfile(false)} profile={userProfile} onSave={handleSaveProfile} />
       <PostCreationSheet isOpen={isCreatingPost} onClose={() => setIsCreatingPost(false)} onPost={handlePublishPost} />
    </div>
  );
}