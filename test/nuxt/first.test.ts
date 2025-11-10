import { expect, describe, it } from "vitest";
import { setup, $fetch } from "@nuxt/test-utils";
import type { Product } from "~/types/api/products";

// Test data factory
const createProduct = (overrides = {}) => ({
  id: 1,
  name: "Product A",
  price: 29.99,
  ...overrides,
});

describe("Shop API - /api/product/[id]", async () => {
  await setup({
    server: true,
  });

  describe("GET /api/product/:id", () => {
    it("should return product with correct structure for valid ID", async () => {
      const productId = 1;
      const expectedProduct = createProduct();

      // Act
      const product = (await $fetch(`/api/product/${productId}`)) as Product;

      // Assert
      expect(product).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.any(Number),
      });

      expect(product.id).toBe(productId);
      expect(product.name).toBe(expectedProduct.name);
      expect(product.price).toBe(expectedProduct.price);
    });

    it("should have product with positive price", async () => {
      // Arrange
      const productId = 1;

      // Act
      const product = (await $fetch(`/api/product/${productId}`)) as Product;

      // Assert
      expect(product.price).toBeGreaterThan(0);
    });

    it("should return product with non-empty name", async () => {
      // Arrange
      const productId = 1;

      // Act
      const product = (await $fetch(`/api/product/${productId}`)) as Product;

      // Assert
      expect(product.name).toBeTruthy();
      expect(product.name.length).toBeGreaterThan(0);
    });

    it("should return product details quickly", async () => {
      const productId = 1;

      // Act with timeout
      const response = (await $fetch(`/api/product/${productId}`)) as Product;

      // Assert
      expect(response).toMatchObject({
        id: productId,
        name: expect.any(String),
        price: expect.any(Number),
      });
    }, 10000); // 10 second timeout for this test
  });
});
