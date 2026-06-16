"use client";

import { Product } from "@/shared/models/Product";
import { productService } from "@/features/1_matching/services/productService";

export const productImportExportService = {
  async exportProducts(products: Product[]): Promise<void> {
    const exportData = products.map((product) => ({
      name: product.name,
      description: product.description,
      price: product.price,
      imageUrl: product.imageUrl,
      category: product.category,
      tags: product.tags,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  async importProducts(file: File): Promise<{
    success: Product[];
    errors: { row: number; error: string }[];
  }> {
    const text = await file.text();
    let importData: any[];
    try {
      importData = JSON.parse(text);
    } catch (error) {
      throw new Error("無効なJSONファイルです");
    }

    const results = {
      success: [] as Product[],
      errors: [] as { row: number; error: string }[],
    };

    for (let i = 0; i < importData.length; i++) {
      const data = importData[i];
      try {
        // 必須フィールドの検証
        if (!data.name || !data.price || !data.category) {
          throw new Error("必須フィールドが不足しています");
        }

        // 価格の検証
        if (typeof data.price !== "number" || data.price < 0) {
          throw new Error("無効な価格です");
        }

        // タグの検証
        if (!Array.isArray(data.tags)) {
          data.tags = [];
        }

        const product = await productService.createProduct({
          name: data.name,
          description: data.description || "",
          price: data.price,
          imageUrl: data.imageUrl || "",
          category: data.category,
          tags: data.tags,
        });

        results.success.push(product);
      } catch (error) {
        results.errors.push({
          row: i + 1,
          error: error instanceof Error ? error.message : "不明なエラー",
        });
      }
    }

    return results;
  },
}; 