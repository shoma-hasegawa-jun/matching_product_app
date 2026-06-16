"use client";

import { useState, useRef } from "react";
import { Product } from "@/shared/models/Product";
import { productImportExportService } from "../services/productImportExportService";

interface ProductImportExportProps {
  products: Product[];
  onImportComplete: () => void;
}

export function ProductImportExport({
  products,
  onImportComplete,
}: ProductImportExportProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: Product[];
    errors: { row: number; error: string }[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      await productImportExportService.exportProducts(products);
    } catch (error) {
      console.error("エクスポートに失敗しました:", error);
      alert("エクスポートに失敗しました");
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportResults(null);

    try {
      const results = await productImportExportService.importProducts(file);
      setImportResults(results);
      if (results.success.length > 0) {
        onImportComplete();
      }
    } catch (error) {
      console.error("インポートに失敗しました:", error);
      alert("インポートに失敗しました");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <button
          onClick={handleExport}
          className="btn btn-secondary"
          disabled={products.length === 0}
        >
          エクスポート
        </button>
        <div>
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            ref={fileInputRef}
            className="hidden"
            id="import-file"
          />
          <label
            htmlFor="import-file"
            className="btn btn-primary cursor-pointer"
          >
            {isImporting ? "インポート中..." : "インポート"}
          </label>
        </div>
      </div>

      {importResults && (
        <div className="mt-4 space-y-4">
          {importResults.success.length > 0 && (
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-green-800 font-semibold mb-2">
                インポート成功
              </h3>
              <p className="text-green-700">
                {importResults.success.length}件の商品をインポートしました
              </p>
            </div>
          )}

          {importResults.errors.length > 0 && (
            <div className="bg-red-50 p-4 rounded-lg">
              <h3 className="text-red-800 font-semibold mb-2">
                インポートエラー
              </h3>
              <ul className="list-disc list-inside space-y-1">
                {importResults.errors.map((error, index) => (
                  <li key={index} className="text-red-700">
                    {error.row}行目: {error.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 