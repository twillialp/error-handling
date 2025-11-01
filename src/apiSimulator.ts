import { DataError, NetworkError } from "./errors";

export type Product = { id: number; name: string; price: number };
export type Review = { productId: number; rating: number; comment: string };
export type SalesReport = { totalSales: number; unitsSold: number; averagePrice: number };

function delay(ms: number) {
  return new Promise<void>((res) => setTimeout(res, ms));
}

export async function fetchProductCatalog(): Promise<Product[]> {
  await delay(1000);
  if (Math.random() < 0.2) {
    throw new NetworkError("Failed to fetch product catalog", 503);
  }

  const products: Product[] = [
    { id: 1, name: "Laptop", price: 1200 },
    { id: 2, name: "Headphones", price: 200 },
    { id: 3, name: "Keyboard", price: 90 }
  ];

  if (Math.random() < 0.05) {
    const badItem = { id: 4, name: "Broken Item" } as unknown;
    throw new DataError("Catalog item missing price", { item: badItem });
  }

  return products;
}


export async function fetchProductReviews(productId: number): Promise<Review[]> {
  await delay(1500);

  if (productId < 0) {
    throw new DataError("Invalid productId for reviews", { productId });
  }

  if (Math.random() < 0.25) {
    throw new NetworkError(`Failed to fetch reviews for product ID ${productId}`, 504);
  }

  const pool = [
    "Great value for money.",
    "Works as expected.",
    "Could be better.",
    "Exceeded my expectations!",
    "Not worth the price."
  ];

  
  const r1: Review = { productId, rating: (productId % 5) + 1, comment: pool[(productId + 0) % pool.length] };
  const r2: Review = { productId, rating: ((productId + 1) % 5) + 1, comment: pool[(productId + 1) % pool.length] };
  const r3: Review = { productId, rating: ((productId + 2) % 5) + 1, comment: pool[(productId + 2) % pool.length] };

  return [r1, r2, r3];
}


export async function fetchSalesReport(): Promise<SalesReport> {
  await delay(1000);

  if (Math.random() < 0.2) {
    throw new NetworkError("Failed to fetch sales report", 502);
  }

  const unitsSold = 500 + Math.floor(Math.random() * 300);
  const averagePrice = 150 + Math.floor(Math.random() * 100);
  const totalSales = unitsSold * averagePrice;

  return { totalSales, unitsSold, averagePrice };
}
