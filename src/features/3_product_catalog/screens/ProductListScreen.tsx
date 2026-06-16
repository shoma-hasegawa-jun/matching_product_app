"use client";

import { useState, useEffect, useCallback } from "react";
import { Product } from "@/shared/models/Product";
import { productService } from "@/features/1_matching/services/productService";
import { ProductForm } from "../components/ProductForm";
import { ProductFilter } from "../components/ProductFilter";
import { ProductSort } from "../components/ProductSort";
import { ProductImportExport } from "../components/ProductImportExport";
import { BulkActions } from "../components/BulkActions";
import { ProductDetail } from "../components/ProductDetail";
import { ProductCard } from "../components/ProductCard";
import { useProductCatalog } from "@/features/3_product_catalog/hooks/useProductCatalog";
import { motion, AnimatePresence } from "framer-motion";
import { Grid, List, SlidersHorizontal, Scale, Heart } from "lucide-react";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useProductComparison } from "../hooks/useProductComparison";
import { ProductComparison } from "../components/ProductComparison";
import { useFavorites } from "../hooks/useFavorites";
import { FavoritesList } from "../components/FavoritesList";
import { Cart } from "../components/Cart";
import { CartButton } from "../components/CartButton";
import { useCart } from "../hooks/useCart";

export function ProductListScreen() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"price" | "name" | "newest">("newest");
  const [filters, setFilters] = useState({
    category: "",
    priceRange: [0, 100000] as [number, number],
    tags: [] as string[],
  });

  const { products, loading, error, hasMore, loadMore } = useProductCatalog();
  const { observerTarget, isLoading: isLoadingMore } = useInfiniteScroll(
    products,
    loadMore
  );

  const {
    comparisonProducts,
    isComparisonOpen,
    addToComparison,
    removeFromComparison,
    clearComparison,
    openComparison,
    closeComparison,
    canAddMore,
  } = useProductComparison();

  const {
    favorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
  } = useFavorites();
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  const { addToCart } = useCart();

  const filteredProducts = products
    .filter((product) => {
      if (filters.category && product.category !== filters.category) return false;
      if (
        product.price < filters.priceRange[0] ||
        product.price > filters.priceRange[1]
      )
        return false;
      if (
        filters.tags.length > 0 &&
        !filters.tags.some((tag) => product.tags.includes(tag))
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price":
          return a.price - b.price;
        case "name":
          return a.name.localeCompare(b.name);
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleSubmit = async (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, data);
      } else {
        await productService.createProduct(data);
      }
      setIsFormOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleDelete = async (product: Product) => {
    try {
      await productService.deleteProduct(product.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDelete = async (products: Product[]) => {
    try {
      await productService.bulkDelete(products);
      setSelectedProducts([]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkCategoryChange = async (products: Product[], category: string) => {
    try {
      await productService.bulkUpdateCategory(products, category);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkTagAdd = async (products: Product[], tag: string) => {
    try {
      await productService.bulkAddTag(products, tag);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkTagRemove = async (products: Product[], tag: string) => {
    try {
      await productService.bulkRemoveTag(products, tag);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProductSelect = (product: Product) => {
    setSelectedProducts((prev) => {
      const isSelected = prev.some((p) => p.id === product.id);
      if (isSelected) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleSortChange = (sortedProducts: Product[]) => {
    // This function is no longer used in the new implementation
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  const handleLike = useCallback(
    (product: Product) => {
      if (isFavorite(product.id)) {
        removeFromFavorites(product.id);
      } else {
        addToFavorites(product);
      }
    },
    [isFavorite, addToFavorites, removeFromFavorites]
  );

  const handleShare = (product: Product) => {
    // TODO: 共有機能の実装
    console.log("Shared:", product);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">エラーが発生しました: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">商品カタログ</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <SlidersHorizontal size={20} />
            <span>フィルター</span>
          </button>
          <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-full transition-colors ${
                viewMode === "grid"
                  ? "bg-white shadow"
                  : "hover:bg-gray-200"
              }`}
            >
              <Grid size={20} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-full transition-colors ${
                viewMode === "list"
                  ? "bg-white shadow"
                  : "hover:bg-gray-200"
              }`}
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <ProductFilter
              filters={filters}
              onFilterChange={setFilters}
              onSortChange={setSortBy}
              currentSort={sortBy}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`grid gap-6 ${
          viewMode === "grid"
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "grid-cols-1"
        }`}
      >
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <ProductCard
                product={product}
                onLike={handleLike}
                onAddToCart={handleAddToCart}
                onShare={handleShare}
                onClick={() => setSelectedProduct(product)}
                onCompare={() => {
                  if (canAddMore) {
                    addToComparison(product);
                  }
                }}
                canCompare={canAddMore}
                isFavorite={isFavorite(product.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {isLoadingMore && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      )}

      <div ref={observerTarget} className="h-4" />

      {filteredProducts.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">条件に一致する商品が見つかりませんでした。</p>
        </div>
      )}

      <div className="flex justify-between items-center mt-8">
        <div className="flex gap-4">
          <ProductImportExport
            products={products}
            onImportComplete={() => {}}
          />
          <button
            onClick={() => {
              setEditingProduct(null);
              setIsFormOpen(true);
            }}
            className="btn btn-primary"
          >
            新規商品追加
          </button>
        </div>
        <BulkActions
          selectedProducts={selectedProducts}
          onDelete={handleBulkDelete}
          onCategoryChange={handleBulkCategoryChange}
          onTagAdd={handleBulkTagAdd}
          onTagRemove={handleBulkTagRemove}
        />
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">
              {editingProduct ? "商品の編集" : "新規商品の追加"}
            </h2>
            <ProductForm
              initialData={editingProduct || undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingProduct(null);
              }}
            />
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onEdit={(product) => {
            setSelectedProduct(null);
            setEditingProduct(product);
            setIsFormOpen(true);
          }}
          onDelete={handleDelete}
          onLike={handleLike}
          onShare={handleShare}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* お気に入りボタン */}
      <div className="fixed bottom-8 right-8 z-40 flex gap-4">
        {favorites.length > 0 && (
          <button
            onClick={() => setIsFavoritesOpen(true)}
            className="bg-white text-primary px-6 py-3 rounded-full shadow-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <Heart size={20} className="fill-primary" />
            <span>お気に入り ({favorites.length})</span>
          </button>
        )}
        {comparisonProducts.length > 0 && (
          <button
            onClick={openComparison}
            className="bg-primary text-white px-6 py-3 rounded-full shadow-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Scale size={20} />
            <span>商品を比較 ({comparisonProducts.length})</span>
          </button>
        )}
      </div>

      {/* お気に入りリストモーダル */}
      <AnimatePresence>
        {isFavoritesOpen && (
          <FavoritesList
            favorites={favorites}
            onClose={() => setIsFavoritesOpen(false)}
            onRemove={removeFromFavorites}
            onAddToCart={handleAddToCart}
            onShare={handleShare}
            onCompare={addToComparison}
          />
        )}
      </AnimatePresence>

      {/* 商品比較モーダル */}
      <AnimatePresence>
        {isComparisonOpen && (
          <ProductComparison
            products={comparisonProducts}
            onClose={closeComparison}
            onRemove={removeFromComparison}
            onAddToCart={handleAddToCart}
            onLike={handleLike}
            onShare={handleShare}
          />
        )}
      </AnimatePresence>

      <Cart />
      <CartButton />
    </div>
  );
} 