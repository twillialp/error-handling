import { fetchProductCatalog, fetchProductReviews, fetchSalesReport, Product, Review, SalesReport } from "./src/apiSimulator.js";
import { DataError, NetworkError } from "./src/errors.js";
import { retryPromise } from "./src/utils.js";

async function main() {
  console.log("Starting dashboard fetch…");

  let products: Product[] = [];
  try {
    products = await retryPromise(() => fetchProductCatalog(), 3, 400);
    console.log("Catalog:", products.map(p => p.name).join(", "));
  } catch (err) {
    if (err instanceof NetworkError) {
      console.error(`[Network] Catalog error: ${err.message} (status ${err.status ?? "n/a"})`);
    } else if (err instanceof DataError) {
      console.error("[Data] Catalog error:", err.message, "details:", err.details);
    } else {
      console.error("[Unknown] Catalog error:", err);
    }

  }


  const reviewsByProduct = new Map<number, Review[]>();
  if (products.length > 0) {
    const reviewPromises = products.map((p) =>
      retryPromise(() => fetchProductReviews(p.id), 2, 300)
    );

    const settled = await Promise.allSettled(reviewPromises);
    settled.forEach((result, i) => {
      const productId = products[i].id;
      if (result.status === "fulfilled") {
        reviewsByProduct.set(productId, result.value);
      } else {
        const err = result.reason;
        if (err instanceof NetworkError) {
          console.error(`[Network] Reviews error (product ${productId}): ${err.message}`);
        } else if (err instanceof DataError) {
          console.error(`[Data] Reviews error (product ${productId}): ${err.message}`, "details:", err.details);
        } else {
          console.error(`[Unknown] Reviews error (product ${productId}):`, err);
        }
      }
    });
  } else {
    console.log("No products; skipping reviews.");
  }

  let sales: SalesReport | null = null;
  try {
    sales = await retryPromise(() => fetchSalesReport(), 3, 400);
    console.log("Sales report:", sales);
  } catch (err) {
    if (err instanceof NetworkError) {
      console.error(`[Network] Sales error: ${err.message}`);
    } else {
      console.error("[Unknown] Sales error:", err);
    }
  }


  console.log("\n--- Dashboard Summary ---");
  console.log(`Products: ${products.length}`);
  for (const p of products) {
    const r = reviewsByProduct.get(p.id) ?? [];
    const avg =
      r.length > 0 ? (r.reduce((s, x) => s + x.rating, 0) / r.length).toFixed(2) : "n/a";
    console.log(`- ${p.name} ($${p.price}) — Reviews: ${r.length}, Avg rating: ${avg}`);
  }
  if (sales) {
    console.log(`Sales: units=${sales.unitsSold}, avgPrice=$${sales.averagePrice}, total=$${sales.totalSales}`);
  } else {
    console.log("Sales: unavailable");
  }


  await chainDemo();
}


function chainDemo() {
  console.log("\n--- Chain demo ---");
  return fetchProductCatalog()
    .then((products) => {
      console.log(`Chain: got ${products.length} products`);
      return fetchSalesReport();
    })
    .then((sales) => {
      console.log("Chain: sales report total =", sales.totalSales);
    })
    .catch((err) => {
      console.error("Chain: error encountered ->", err instanceof Error ? err.name + ": " + err.message : err);
    })
    .finally(() => {
      console.log("Chain: finished.");
    });
}

main()
  .catch((e) => console.error("UNEXPECTED TOP-LEVEL ERROR:", e))
  .finally(() => console.log("All API calls attempted."));
