<template>
  <div
    class="max-w-sm bg-white border border-gray-200 rounded-lg p-4 flex flex-col text-center"
  >
    <div class="mt-4">
      <h3 class="text-xl font-bold">{{ item.name }}</h3>
      <p class="text-gray-600 mt-2 text-lg">${{ item.price.toFixed(2) }}</p>

      <!-- Favorite Button -->
      <button
        @click="toggleFavorite(item.id)"
        :aria-label="
          isFavorite(item.id) ? 'Remove from Favorites' : 'Add to Favorites'
        "
        class="mt-4 inline-block text-red-500 hover:text-red-700 transition-colors"
      >
        <svg
          v-if="isFavorite(item.id)"
          xmlns="http://www.w3.org/2000/svg"
          fill="currentColor"
          viewBox="0 0 24 24"
          class="w-6 h-6"
        >
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          class="w-6 h-6"
        >
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <NuxtLink
        :to="`/product/${item.id}`"
        class="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        View Details
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
import { useFavoritesStore } from "~/stores/favorites"; // Import the favorites store

const props = defineProps({
  item: Object,
});

// Use the Pinia store
const favoritesStore = useFavoritesStore();

// Methods to interact with the favorites store
const toggleFavorite = (itemId) => {
  favoritesStore.toggleFavorite(itemId); // Call action to toggle favorite
};

const isFavorite = (itemId) => {
  return favoritesStore.isFavorite(itemId); // Check if item is favorited
};
</script>
