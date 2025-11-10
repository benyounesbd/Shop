<template>
  <div v-if="product">
    <h1>{{ product.name }}</h1>
    <p>${{ product.price }}</p>
  </div>
</template>

<script setup>
const { id } = useRoute().params; // Get the dynamic 'id' from the route params
const { data: product } = await useFetch(`/api/product/${id}`);
</script>
