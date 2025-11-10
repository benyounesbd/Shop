<template>
  <div>
    <!-- Global header or navigation -->
    <header>
      <nav>
        <ul>
          <h1>{{ num }}</h1>
          <li><NuxtLink to="/">Home</NuxtLink></li>
          <li><NuxtLink to="/profile">Shop</NuxtLink></li>
        </ul>
      </nav>
    </header>

    <!-- Main content: This will render your page content -->
    <main>
      <NuxtPage />
    </main>

    <!-- Global footer -->
    <footer>
      <p>© 2025 Your Company</p>
    </footer>
  </div>
</template>

<script setup>
const favoritesStore = useFavoritesStore();

// Compute the number of items reactively
const num = computed(() => favoritesStore.items.length);
</script>

<style scoped>
/* Global styles for header, footer, etc. */
header {
  background-color: #333;
  color: white;
  padding: 10px;
}
footer {
  background-color: #222;
  color: white;
  padding: 10px;
}
</style>
