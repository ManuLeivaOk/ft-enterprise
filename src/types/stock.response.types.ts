import { Category } from "./category.types";

export type StockItem = {
    id: number;
    name: string;
    category: Category;
    categoryId: number;
    supplier: string;
    price: string;
    quantity: number;
    sku: string;
    description: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  
  export type StockResponse = {
    data: StockItem[];
    meta: {
      page: string;
      limit: string;
      total: number;
      totalPages: number;
      hasPrevious: boolean;
      hasNext: boolean;
    };
  };