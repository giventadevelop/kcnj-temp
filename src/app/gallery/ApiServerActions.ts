'use server';

/**
 * Public gallery data. The rules (tenant, public/active filters, search fields, sorting, media
 * limits) live in @adwiise/site-features/gallery so every satellite behaves the same; this file
 * only binds them to this site's backend and types.
 */
import {
  loadGalleryAlbum,
  loadGalleryAlbumFilterOptions,
  loadGalleryAlbums,
  loadGalleryCategories,
  loadGalleryEventFilterOptions,
  loadGalleryEventMedia,
  loadGalleryEvents,
  searchGalleryAlbums,
  searchGalleryEvents,
  type GalleryAlbumExtraFilters,
  type GalleryEventExtraFilters,
} from '@adwiise/site-features/gallery';
import { sfBackend } from '@/lib/site-features/backend';
import type {
  EventDetailsDTO,
  EventMediaDTO,
  GalleryAlbumDTO,
  GalleryAlbumWithMedia,
  GalleryCategoryDTO,
} from '@/types';

export type { GalleryAlbumExtraFilters, GalleryEventExtraFilters };

export interface GalleryAlbumFilterOptions {
  categories: GalleryCategoryDTO[];
  years: number[];
  locations: string[];
}

export interface GalleryEventFilterOptions {
  years: number[];
  locations: string[];
  eventTypes: { id: number; name: string }[];
}

export interface GalleryEventWithMedia {
  event: EventDetailsDTO;
  media: EventMediaDTO[];
  totalMediaCount: number;
}

export interface GalleryPageData {
  eventsWithMedia: GalleryEventWithMedia[];
  totalEvents: number;
  currentPage: number;
  totalPages: number;
}

export interface GalleryPageDataWithAlbums {
  eventsWithMedia: GalleryEventWithMedia[];
  albumsWithMedia: GalleryAlbumWithMedia[];
  totalEvents: number;
  totalAlbums: number;
  currentPage: number;
  totalPages: number;
}

export async function fetchEventsForGallery(
  page: number = 0,
  size: number = 12,
  searchTerm: string = '',
  startDate?: string,
  endDate?: string,
  extraFilters?: GalleryEventExtraFilters,
): Promise<GalleryPageData> {
  return loadGalleryEvents<EventDetailsDTO, EventMediaDTO>(sfBackend, page, size, searchTerm, startDate, endDate, extraFilters);
}

export async function fetchEventMedia(
  eventId: number,
  page: number = 0,
  size: number = 20,
): Promise<{ media: EventMediaDTO[]; totalCount: number }> {
  return loadGalleryEventMedia<EventMediaDTO>(sfBackend, eventId, page, size);
}

export async function searchEventsForGallery(searchTerm: string, startDate?: string, endDate?: string): Promise<EventDetailsDTO[]> {
  return searchGalleryEvents<EventDetailsDTO>(sfBackend, searchTerm, startDate, endDate);
}

export async function searchAlbumsForGalleryTypeahead(query: string): Promise<GalleryAlbumDTO[]> {
  return searchGalleryAlbums<GalleryAlbumDTO>(sfBackend, query);
}

export async function fetchAlbumsForGallery(
  page: number = 0,
  size: number = 12,
  searchTerm: string = '',
  startDate?: string,
  endDate?: string,
  extraFilters?: GalleryAlbumExtraFilters,
): Promise<{ albumsWithMedia: GalleryAlbumWithMedia[]; totalAlbums: number; currentPage: number; totalPages: number }> {
  return loadGalleryAlbums<GalleryAlbumDTO, EventMediaDTO>(sfBackend, page, size, searchTerm, startDate, endDate, extraFilters) as Promise<{
    albumsWithMedia: GalleryAlbumWithMedia[];
    totalAlbums: number;
    currentPage: number;
    totalPages: number;
  }>;
}

export async function fetchAlbumWithMedia(albumId: number): Promise<GalleryAlbumWithMedia | null> {
  return loadGalleryAlbum<GalleryAlbumDTO, EventMediaDTO>(sfBackend, albumId) as Promise<GalleryAlbumWithMedia | null>;
}

export async function fetchGalleryCategoriesForGallery(): Promise<GalleryCategoryDTO[]> {
  return loadGalleryCategories<GalleryCategoryDTO>(sfBackend);
}

export async function fetchGalleryAlbumFilterOptions(): Promise<GalleryAlbumFilterOptions> {
  return loadGalleryAlbumFilterOptions<GalleryCategoryDTO>(sfBackend);
}

export async function fetchGalleryEventFilterOptions(): Promise<GalleryEventFilterOptions> {
  return loadGalleryEventFilterOptions(sfBackend);
}
