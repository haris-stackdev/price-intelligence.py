import axios from 'axios';
import type {
  SearchResponse,
  StoreHealth,
  PriceAlert,
  PriceHistoryPoint,
  DashboardStats,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// --- Health ---
export const getHealth = () => api.get('/health');

// --- Search ---
export const searchProducts = (query: string): Promise<{ data: SearchResponse }> =>
  api.post('/search', { query });

// --- Products ---
export const getProducts = () => api.get('/products');
export const getProductById = (id: number) => api.get(`/products/${id}`);
export const getProductHistory = (id: number): Promise<{ data: PriceHistoryPoint[] }> =>
  api.get(`/products/${id}/history`);
export const refreshProduct = (id: number) => api.post(`/products/${id}/refresh`);

// --- Stores ---
export const getStores = (): Promise<{ data: StoreHealth[] }> => api.get('/stores');
export const toggleStore = (code: string, is_enabled: boolean) =>
  api.patch(`/stores/${code}`, { is_enabled });

// --- Alerts ---
export const getAlerts = (): Promise<{ data: PriceAlert[] }> => api.get('/alerts');
export const createAlert = (body: {
  product_id: number;
  target_price: number;
  notify_email: string;
  currency?: string;
}) => api.post('/alerts', body);
export const updateAlert = (id: number, status: string) =>
  api.patch(`/alerts/${id}`, { status });
export const deleteAlert = (id: number) => api.delete(`/alerts/${id}`);

// --- Dashboard ---
export const getDashboardStats = (): Promise<{ data: DashboardStats }> =>
  api.get('/dashboard/stats');
