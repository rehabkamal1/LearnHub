import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private STORAGE_KEY = 'learnhub_favorite_teachers';
  
  favoriteIds = signal<string[]>(this.loadFavorites());

  private loadFavorites(): string[] {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      return saved ? JSON.parse(saved) : ['1', 'tch_1'];
    } catch {
      return ['1', 'tch_1'];
    }
  }

  isFavorite(id: string | number): boolean {
    const strId = String(id);
    return this.favoriteIds().includes(strId);
  }

  toggleFavorite(id: string | number) {
    const strId = String(id);
    const current = this.favoriteIds();
    let updated: string[];
    
    if (current.includes(strId)) {
      updated = current.filter(item => item !== strId);
    } else {
      updated = [...current, strId];
    }
    
    this.favoriteIds.set(updated);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
  }
}
