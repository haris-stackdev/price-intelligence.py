export interface SearchOffer {
  store_name: string;
  store_code: string;
  seller_name?: string;
  title: string;
  price: number;
  original_price?: number;
  discount_percent?: number;
  currency: string;
  shipping_cost: number;
  taxes: number;
  landed_price: number;
  stock_status: 'in_stock' | 'out_of_stock' | 'pre_order';
  rating?: number;
  review_count?: number;
  image_url?: string;
  product_url: string;
  match_confidence: number;
  match_type: string;
  is_best_deal?: boolean;
  retrieved_at?: string;
}

export interface MatchedProductGroup {
  product_id?: number;
  title: string;
  brand?: string;
  model?: string;
  image_url?: string;
  lowest_landed_price: number;
  highest_landed_price: number;
  average_landed_price: number;
  median_landed_price: number;
  price_difference: number;
  savings_percentage: number;
  cheapest_store: string;
  offers_count: number;
  last_updated?: string;
  offers: SearchOffer[];
}

export interface StoreSearchStat {
  store_name: string;
  store_code: string;
  success: boolean;
  offers_count: number;
  latency_ms: number;
  error?: string;
  status_message?: string;
}

export interface SearchResponse {
  query: string;
  total_products_found: number;
  stores_searched: number;
  successful_stores: number;
  failed_stores: number;
  execution_time_ms: number;
  store_stats: StoreSearchStat[];
  products: MatchedProductGroup[];
  timestamp: string;
}

export interface StoreHealth {
  id: number;
  name: string;
  code: string;
  base_url: string;
  is_enabled: boolean;
  status: 'online' | 'degraded' | 'offline';
  success_rate: number;
  avg_response_ms: number;
  total_requests: number;
  failure_count: number;
  last_checked_at?: string;
}

export interface PriceAlert {
  id: number;
  product_id: number;
  product_title?: string;
  target_price: number;
  currency: string;
  notify_email: string;
  status: 'active' | 'triggered' | 'paused' | 'cancelled';
  created_at: string;
  triggered_at?: string;
}

export interface PriceHistoryPoint {
  recorded_at: string;
  date: string;
  store_name: string;
  store_code: string;
  price: number;
  shipping_cost: number;
  landed_price: number;
  currency: string;
}

export interface DashboardStats {
  tracked_products: number;
  active_alerts: number;
  price_drops_count: number;
  average_savings_pct: number;
  enabled_stores_count: number;
  recent_notifications: Array<{
    id: number;
    product_name: string;
    store_name: string;
    old_price: number;
    new_price: number;
    savings_percent: number;
    message: string;
    created_at: string;
  }>;
}
