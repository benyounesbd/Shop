export default defineEventHandler(async (event) => {
  const { id } = event.context.params;

  if (!id || isNaN(Number(id))) {
    throw createError({ statusCode: 400, message: "Invalid product ID" });
  }

  // Mock product data based on the ID
  const products = await $fetch("/api/shop");
  // Find the product by the ID
  const product = products.find((p) => p.id === parseInt(id));

  if (!product) {
    throw createError({ statusCode: 404, message: "Product not found" });
  }

  return product;
});
