/**
 * Favorite Service
 * Handles all favorite product operations for consumers
 */

import { IProduct } from '../types';

export interface FavoriteItem {
  id: string;
  productId: string;
  product: IProduct;
  userId: string;
  addedAt: string;
  notes?: string;
}

class FavoriteService {
  private storageKey = 'agrichain_favorites';

  /**
   * Get all favorites for a user
   */
  async getFavorites(userId: string): Promise<FavoriteItem[]> {
    try {
      // In production, this would be an API call
      // For now, using localStorage
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return [];

      const allFavorites: FavoriteItem[] = JSON.parse(stored);
      return allFavorites.filter(fav => fav.userId === userId);
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  }

  /**
   * Add product to favorites
   */
  async addFavorite(userId: string, product: IProduct): Promise<FavoriteItem> {
    try {
      const stored = localStorage.getItem(this.storageKey);
      const allFavorites: FavoriteItem[] = stored ? JSON.parse(stored) : [];

      // Check if already exists
      const exists = allFavorites.find(
        fav => fav.userId === userId && fav.productId === product.id
      );

      if (exists) {
        return exists;
      }

      const newFavorite: FavoriteItem = {
        id: `fav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        productId: product.id,
        product,
        userId,
        addedAt: new Date().toISOString(),
      };

      allFavorites.push(newFavorite);
      localStorage.setItem(this.storageKey, JSON.stringify(allFavorites));

      return newFavorite;
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  }

  /**
   * Remove product from favorites
   */
  async removeFavorite(userId: string, productId: string): Promise<void> {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;

      const allFavorites: FavoriteItem[] = JSON.parse(stored);
      const filtered = allFavorites.filter(
        fav => !(fav.userId === userId && fav.productId === productId)
      );

      localStorage.setItem(this.storageKey, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  }

  /**
   * Check if product is favorited by user
   */
  async isFavorite(userId: string, productId: string): Promise<boolean> {
    try {
      const favorites = await this.getFavorites(userId);
      return favorites.some(fav => fav.productId === productId);
    } catch (error) {
      console.error('Error checking favorite:', error);
      return false;
    }
  }

  /**
   * Get favorite count for user
   */
  async getFavoriteCount(userId: string): Promise<number> {
    try {
      const favorites = await this.getFavorites(userId);
      return favorites.length;
    } catch (error) {
      console.error('Error getting favorite count:', error);
      return 0;
    }
  }

  /**
   * Clear all favorites for user
   */
  async clearFavorites(userId: string): Promise<void> {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;

      const allFavorites: FavoriteItem[] = JSON.parse(stored);
      const filtered = allFavorites.filter(fav => fav.userId !== userId);

      localStorage.setItem(this.storageKey, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error clearing favorites:', error);
      throw error;
    }
  }

  /**
   * Get favorite product IDs for quick lookup
   */
  async getFavoriteIds(userId: string): Promise<string[]> {
    try {
      const favorites = await this.getFavorites(userId);
      return favorites.map(fav => fav.productId);
    } catch (error) {
      console.error('Error getting favorite IDs:', error);
      return [];
    }
  }
}

export const favoriteService = new FavoriteService();
