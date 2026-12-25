import type { BatchSortOption, BatchStatus, CropCategory } from '@/lib/constants';

export interface Crop {
  id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string | null;
}

export interface Batch {
  id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  displayGroup?: 'homepage' | 'harvest';
  createdAt: string | null;
}

export interface BatchListResponse {
  data: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BatchQuery {
  available?: 'true' | 'false';
  search?: string;
  category?: CropCategory;
  district?: string;
  sort?: BatchSortOption;
  group?: 'homepage' | 'harvest';
  page?: number;
  limit?: number;
}

