"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  ADD_LINES_MUTATION,
  CART_ATTRIBUTES_UPDATE_MUTATION,
  CREATE_CART_MUTATION,
  GET_CART_QUERY,
  REMOVE_LINES_MUTATION,
  UPDATE_LINES_MUTATION,
  formatVariantId,
  shopifyFetch,
} from "@/lib/shopify";
import { useAttribution } from "@/context/AttributionContext";
import { useAnalytics } from "@/context/AnalyticsContext";
import {
  buildAttributionAttributePatch,
  getAttributionAttributeFingerprint,
  ShopifyCartAttribute,
} from "@/lib/shopify/cart-attributes";
import { trackShopifyEvent } from "@/lib/analytics/shopify-events";
import { assertCartMutationSuccess } from "@/lib/shopify/cart-errors";
import { buildShopifyCatalogContentId } from "@/lib/analytics/meta";

const CLEANUP_ERROR =
  "We could not update your privacy choices in the satchel. Retry before checkout.";

function readCartId() {
  try {
    return localStorage.getItem("shopify_cart_id");
  } catch {
    return null;
  }
}

function saveCartId(id: string | null) {
  try {
    if (id) localStorage.setItem("shopify_cart_id", id);
    else localStorage.removeItem("shopify_cart_id");
  } catch {
    // Private browsers may allow a cart only for the current page.
  }
}

interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  title: string;
  variantTitle?: string;
  handle: string;
  quantity: number;
  price: string;
  currencyCode: string;
  image?: string;
}

/** The most recent successful add, for the "Added to Satchel" confirmation. */
export interface SatchelAddition {
  /** Increments on every add so repeat adds of the same item re-announce. */
  id: number;
  title: string;
  variantTitle?: string;
  quantity: number;
  image?: string;
}

interface ShopifyCartLineNode {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title?: string;
    price?: { amount: string; currencyCode: string };
    image?: {
      url: string;
      altText?: string;
      width?: number;
      height?: number;
    };
    product: {
      id: string;
      title: string;
      handle: string;
      featuredImage?: {
        url: string;
        altText?: string;
        width?: number;
        height?: number;
      };
    };
  };
}

interface ShopifyCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  attributes?: ShopifyCartAttribute[];
  lines: { edges: Array<{ node: ShopifyCartLineNode }> };
  cost: {
    totalAmount: { amount: string; currencyCode: string };
  };
}

interface ShopifyCartContextType {
  items: CartItem[];
  itemCount: number;
  cartTotal: string;
  checkoutUrl: string;
  isReadyForCheckout: boolean;
  retryCheckout: () => void;
  isLoading: boolean;
  error: string | null;
  addItem: (variantId: string, quantity: number) => Promise<void>;
  lastAdded: SatchelAddition | null;
  dismissLastAdded: () => void;
  updateItemQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const ShopifyCartContext = createContext<ShopifyCartContextType | undefined>(undefined);

function mutationPayload<T>(response: unknown, operationName: string): T {
  const record = response as {
    data?: Record<string, T | undefined>;
    errors?: Array<{ message?: string }>;
  };
  const payload = record.data?.[operationName];
  if (payload) return payload;

  const message = record.errors?.[0]?.message;
  throw new Error(message || "Shopify returned an invalid cart response.");
}

export function ShopifyCartProvider({ children }: { children: React.ReactNode }) {
  const { cartAttributes, ready: attributionReady } = useAttribution();
  const { trackAddToCart } = useAnalytics();
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<SatchelAddition | null>(null);
  const dismissLastAdded = useCallback(() => setLastAdded(null), []);
  const initializationStartedRef = useRef(false);
  const adding = useRef(false);
  const [attempt, retry] = useState(0);
  const [syncFailure, setSyncFailure] = useState<string | null>(null);
  const [pendingWrite, setPendingWrite] = useState<string | null>(null);
  const [uncertainCart, setUncertainCart] = useState<string | null>(null);
  const retryCheckout = useCallback(() => retry((n) => n + 1), []);

  const createNewCart = useCallback(
    async (attributes: ShopifyCartAttribute[]): Promise<ShopifyCart> => {
      const response = await shopifyFetch({
        query: CREATE_CART_MUTATION,
        variables: { input: { attributes } },
      });
      const payload = mutationPayload<{
        cart?: ShopifyCart | null;
        userErrors?: Array<{ message: string }>;
        warnings?: Array<{ code: string; message: string; target: string }>;
      }>(response, "cartCreate");

      assertCartMutationSuccess(payload, "create the cart");
      if (!payload.cart) throw new Error("Shopify did not return a cart.");

      setCart(payload.cart);
      saveCartId(payload.cart.id);
      return payload.cart;
    },
    []
  );

  useEffect(() => {
    if (!attributionReady || initializationStartedRef.current) return;
    initializationStartedRef.current = true;

    const initCart = async () => {
      setIsLoading(true);
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlCartId = urlParams.get("cart_id") || urlParams.get("cart");
        const storedCartId = readCartId();
        const cartId = urlCartId || storedCartId;

        if (cartId) {
          const response = await shopifyFetch({
            query: GET_CART_QUERY,
            variables: { cartId },
          });

          if (response.data?.cart) {
            setCart(response.data.cart);
            saveCartId(cartId);
            return;
          }

          if (!urlCartId) saveCartId(null);
        }

        await createNewCart(cartAttributes);
      } catch {
        setError("Failed to initialize cart. Please refresh and try again.");
      } finally {
        setIsLoading(false);
      }
    };

    void initCart();
  }, [attributionReady, cartAttributes, createNewCart]);

  const current = cart?.attributes ?? [];
  const desiredKey = getAttributionAttributeFingerprint(cartAttributes);
  const patch = buildAttributionAttributePatch(current, cartAttributes);
  // If the previous write timed out it may still have reached Shopify.
  // Confirm removal explicitly on withdrawal, even for a locally clean cart.
  const needsCleanup = Boolean(cart && !desiredKey && (patch || uncertainCart === cart.id));
  const syncKey = JSON.stringify([
    cart?.id,
    getAttributionAttributeFingerprint(current),
    desiredKey,
    attempt,
  ]);
  const failed = syncFailure === syncKey;

  useEffect(() => {
    if (!attributionReady || !cart || pendingWrite || failed || (!patch && !needsCleanup)) return;
    const cartId = cart.id;
    const attributes = patch ?? cart.attributes ?? [];
    setPendingWrite(syncKey);
    // Serialize writes across changes in consent. Never replace merchandise
    // with a snapshot taken before a concurrent quantity change.
    void (async () => {
      try {
        const response = await shopifyFetch({
          query: CART_ATTRIBUTES_UPDATE_MUTATION,
          variables: { cartId, attributes },
          timeoutMs: 2500,
        });
        const payload = mutationPayload<{
          cart?: ShopifyCart | null;
          userErrors?: Array<{ message: string }>;
        }>(response, "cartAttributesUpdate");
        assertCartMutationSuccess(payload, "update cart attributes");
        const updated = payload.cart;
        if (
          updated?.id !== cartId ||
          !Array.isArray(updated.attributes) ||
          getAttributionAttributeFingerprint(updated.attributes) !== desiredKey
        ) {
          throw new Error("Unconfirmed cart attribute update.");
        }
        setCart((latest) =>
          latest?.id === cartId ? { ...latest, attributes: updated.attributes } : latest
        );
        setUncertainCart(null);
        setSyncFailure(null);
      } catch {
        setUncertainCart(cartId);
        setSyncFailure(syncKey);
      } finally {
        setPendingWrite(null);
      }
    })();
  }, [attributionReady, cart, desiredKey, failed, needsCleanup, patch, pendingWrite, syncKey]);

  const addItem = async (variantId: string, quantity: number) => {
    if (adding.current || isLoading) throw new Error("Your satchel is being updated.");
    adding.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const currentCart = cart ?? (await createNewCart(cartAttributes));
      const formattedVariantId = formatVariantId(variantId);
      const response = await shopifyFetch({
        query: ADD_LINES_MUTATION,
        variables: {
          cartId: currentCart.id,
          lines: [{ merchandiseId: formattedVariantId, quantity }],
        },
      });
      const payload = mutationPayload<{
        cart?: ShopifyCart | null;
        userErrors?: Array<{ message: string }>;
        warnings?: Array<{ code: string; message: string; target: string }>;
      }>(response, "cartLinesAdd");

      assertCartMutationSuccess(payload, "add the item to the cart");
      if (!payload.cart) throw new Error("Shopify did not return the cart.");
      setCart(payload.cart);

      const addedLine = payload.cart.lines.edges.find(
        ({ node }) => node.merchandise.id === formattedVariantId
      )?.node;
      if (addedLine) {
        setLastAdded((previous) => ({
          id: (previous?.id ?? 0) + 1,
          title: addedLine.merchandise.product.title,
          variantTitle: addedLine.merchandise.title,
          quantity,
          image:
            addedLine.merchandise.image?.url || addedLine.merchandise.product.featuredImage?.url,
        }));
      }
      const addedPrice = Number(addedLine?.merchandise.price?.amount);
      if (addedLine && Number.isFinite(addedPrice) && addedPrice >= 0) {
        void trackShopifyEvent({
          cartId: payload.cart.id,
          product: {
            productGid: addedLine.merchandise.product.id,
            variantGid: addedLine.merchandise.id,
            name: addedLine.merchandise.product.title,
            variantName: addedLine.merchandise.title,
            brand: "Tarifé Attär",
            price: String(addedPrice),
            quantity,
          },
        });
        const metaContentId = buildShopifyCatalogContentId(
          addedLine.merchandise.product.id,
          addedLine.merchandise.id,
          process.env.NEXT_PUBLIC_META_CATALOG_COUNTRY || "US"
        );
        trackAddToCart(
          {
            item_id: addedLine.merchandise.id,
            item_name: addedLine.merchandise.product.title,
            ...(metaContentId ? { meta_content_id: metaContentId } : {}),
            ...(addedLine.merchandise.title ? { item_variant: addedLine.merchandise.title } : {}),
            price: addedPrice,
            quantity,
          },
          addedLine.merchandise.price?.currencyCode || "USD"
        );
      }
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Failed to add item to cart.";
      setError(message);
      throw caughtError;
    } finally {
      adding.current = false;
      setIsLoading(false);
    }
  };

  const updateItemQuantity = async (lineId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(lineId);
      return;
    }

    if (!cart) {
      setError("No cart available.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await shopifyFetch({
        query: UPDATE_LINES_MUTATION,
        variables: {
          cartId: cart.id,
          lines: [{ id: lineId, quantity }],
        },
      });
      const payload = mutationPayload<{
        cart?: ShopifyCart | null;
        userErrors?: Array<{ message: string }>;
        warnings?: Array<{ code: string; message: string; target: string }>;
      }>(response, "cartLinesUpdate");

      assertCartMutationSuccess(payload, "update the item quantity");
      if (!payload.cart) throw new Error("Shopify did not return the cart.");
      setCart(payload.cart);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to update quantity.");
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (lineId: string) => {
    if (!cart) {
      setError("No cart available.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await shopifyFetch({
        query: REMOVE_LINES_MUTATION,
        variables: { cartId: cart.id, lineIds: [lineId] },
      });
      const payload = mutationPayload<{
        cart?: ShopifyCart | null;
        userErrors?: Array<{ message: string }>;
        warnings?: Array<{ code: string; message: string; target: string }>;
      }>(response, "cartLinesRemove");

      assertCartMutationSuccess(payload, "remove the item from the cart");
      if (!payload.cart) throw new Error("Shopify did not return the cart.");
      setCart(payload.cart);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to remove item.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    setIsLoading(true);
    setError(null);
    try {
      saveCartId(null);
      await createNewCart(cartAttributes);
    } catch {
      setError("Failed to clear the cart. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const items: CartItem[] =
    cart?.lines?.edges?.map(({ node }: { node: ShopifyCartLineNode }) => ({
      id: node.id,
      variantId: node.merchandise.id,
      productId: node.merchandise.product.id,
      title: node.merchandise.product.title,
      variantTitle: node.merchandise.title,
      handle: node.merchandise.product.handle,
      quantity: node.quantity,
      price: String(node.merchandise.price?.amount || "0.00"),
      currencyCode: node.merchandise.price?.currencyCode || "USD",
      image: node.merchandise.image?.url || node.merchandise.product.featuredImage?.url,
    })) || [];

  const itemCount = cart?.totalQuantity || 0;
  const cartTotal = String(cart?.cost?.totalAmount?.amount || "0.00");
  const checkoutUrl = cart?.checkoutUrl || "";
  const isReadyForCheckout = Boolean(
    attributionReady &&
    cart &&
    !isLoading &&
    !pendingWrite &&
    !needsCleanup &&
    (!patch || failed) &&
    items.length > 0
  );

  return (
    <ShopifyCartContext.Provider
      value={{
        items,
        itemCount,
        cartTotal,
        checkoutUrl,
        isReadyForCheckout,
        isLoading,
        error: needsCleanup && failed ? CLEANUP_ERROR : error,
        retryCheckout,
        addItem,
        lastAdded,
        dismissLastAdded,
        updateItemQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </ShopifyCartContext.Provider>
  );
}

export function useShopifyCart() {
  const context = useContext(ShopifyCartContext);
  if (context === undefined) {
    throw new Error("useShopifyCart must be used within a ShopifyCartProvider");
  }
  return context;
}
