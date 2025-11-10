<template>
  <div class="p-5 bg-gray-100">
    <div class="gap-4 flex">
      <ItemCard
        v-for="product in shopProducts"
        :key="product.id"
        :item="product"
      />
    </div>
  </div>
</template>

<script setup>
const { data: shopProducts } = await useFetch("/api/shop");
</script>
