import { StockResponse } from "@/types/stock.response.types";
import axios from "axios";

export const getStock = async (
  page = 1,
  limit = 10,
  search = ''
): Promise<StockResponse> => {
  
  const res = await axios.get<StockResponse>(
    `http://localhost:3001/stock?page=${page}&limit=${limit}&name=${search}`
  );
  return res.data;
};

export const deleteStock = async (id: number): Promise<void> => {
  await axios.delete(`http://localhost:3001/stock/${id}`);
};