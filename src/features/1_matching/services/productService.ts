"use client";

import { prisma } from '@/lib/prisma';
import { Product, ProductHelpers } from '@/shared/models/Product';

export const productService = {
  async getProducts(): Promise<Product[]> {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return products.map(p => ({ ...p, tags: JSON.parse(p.tags) }));
  },

  async getProductById(id: string): Promise<Product | null> {
    const product = await prisma.product.findUnique({
      where: { id },
    });
    return product ? { ...product, tags: JSON.parse(product.tags) } : null;
  },

  async createProduct(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const productData = {
      ...data,
      tags: JSON.stringify(data.tags),
    };
    const product = await prisma.product.create({
      data: productData,
    });
    return { ...product, tags: JSON.parse(product.tags) };
  },

  async updateProduct(id: string, data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const productData = {
      ...data,
      tags: JSON.stringify(data.tags),
    };
    const product = await prisma.product.update({
      where: { id },
      data: productData,
    });
    return { ...product, tags: JSON.parse(product.tags) };
  },

  async deleteProduct(id: string): Promise<Product> {
    const product = await prisma.product.delete({
      where: { id },
    });
    return { ...product, tags: JSON.parse(product.tags) };
  },

  async bulkUpdateCategory(products: Product[], category: string): Promise<void> {
    const productIds = products.map((p) => p.id);
    await prisma.product.updateMany({
      where: {
        id: {
          in: productIds,
        },
      },
      data: {
        category,
      },
    });
  },

  async bulkAddTag(products: Product[], tag: string): Promise<void> {
    const productIds = products.map((p) => p.id);
    await prisma.product.updateMany({
      where: {
        id: {
          in: productIds,
        },
      },
      data: {
        tags: JSON.stringify([tag]),
      },
    });
  },

  async bulkRemoveTag(products: Product[], tag: string): Promise<void> {
    const productIds = products.map((p) => p.id);
    const productsToUpdate = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });

    for (const product of productsToUpdate) {
      const tags = JSON.parse(product.tags);
      const updatedTags = tags.filter((t: string) => t !== tag);
      await prisma.product.update({
        where: { id: product.id },
        data: { tags: JSON.stringify(updatedTags) },
      });
    }
  },

  async bulkDelete(products: Product[]): Promise<void> {
    const productIds = products.map((p) => p.id);
    await prisma.product.deleteMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });
  },
}; 