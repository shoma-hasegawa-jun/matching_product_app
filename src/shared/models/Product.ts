export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  images?: string[];
  category: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  stock?: number;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  isSale?: boolean;
  salePrice?: number;
  saleEndDate?: Date;
}

// JSON文字列と配列の相互変換用のヘルパー関数
export const ProductHelpers = {
  tagsToString(tags: string[]): string {
    return JSON.stringify(tags);
  },
  stringToTags(tagsString: string): string[] {
    try {
      return JSON.parse(tagsString);
    } catch {
      return [];
    }
  }
}; 