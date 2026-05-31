// src/types/event.types.ts

export type EventGenre =
  | 'pop' | 'rock' | 'electronic' | 'regional'
  | 'jazz' | 'classical' | 'hiphop' | 'latin';

export interface Artist {
  id: string;
  name: string;
  genre: EventGenre;
  imageUrl: string;
  bio: string;
  socialLinks?: {
    instagram?: string;
    spotify?: string;
    youtube?: string;
  };
}

export interface Venue {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  capacity: number;
  imageUrl?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;           // ISO string
  endDate?: string;
  venue: Venue;
  artists: Artist[];
  genres: EventGenre[];
  imageUrl: string;
  bannerUrl?: string;
  isActive: boolean;
  isFeatured: boolean;
  tags: string[];
  ageRestriction?: number;
  createdAt: string;
}

export interface EventFilters {
  genre?: EventGenre;
  city?: string;
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
  searchQuery?: string;
}
