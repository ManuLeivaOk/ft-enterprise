import { Category } from "@/types/category.types";
import axios from "axios";

export const getCategories = async (): Promise<Category[]> => {
    const res = await axios.get<Category[]>(`http://localhost:3001/categories`);
    return res.data;
  };