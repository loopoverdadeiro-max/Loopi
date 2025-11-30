export interface Comment {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  likes: number;
}

export interface VideoData {
  id: string;
  url: string;
  username: string;
  avatar: string;
  description: string;
  songName: string;
  likes: number;
  comments: number;
  shares: number;
  tags: string[];
}

export interface UserProfile {
  username: string;
  bio: string;
  avatar: string;
  link?: string;
  followers: number;
  following: number;
  likes: number;
}

export interface Story {
  id: string;
  url: string;
  duration: number; // in seconds
  viewed?: boolean;
}

export interface UserWithStories {
  username: string;
  avatar: string;
  stories: Story[];
}


export enum Tab {
  HOME = 'HOME',
  DISCOVER = 'DISCOVER',
  UPLOAD = 'UPLOAD',
  INBOX = 'INBOX',
  PROFILE = 'PROFILE'
}