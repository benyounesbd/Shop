import { defineStore } from "pinia";

export const useFavoritesStore = defineStore("favorites", {
  state: () => ({
    // Array to hold IDs of favorited items
    items: [],
  }),

  actions: {
    // Method to toggle the favorite state of an item
    toggleFavorite(itemId) {
      if (this.items.includes(itemId)) {
        // If item is already in favorites, remove it
        this.items = this.items.filter((id) => id !== itemId);
      } else {
        // Add item to favorites
        this.items.push(itemId);
      }
    },

    // Check if an item is in favorites
    isFavorite(itemId) {
      return this.items.includes(itemId);
    },

    // Get item count
    getCartItemCount() {
      return this.items.length;
    },
  },
});
