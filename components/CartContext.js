'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { totalPiecesOf } from '@/lib/comboPieces';

const CartContext = createContext(null);
const STORAGE_KEY = 'sy_cart_v1';
const LEGACY_STORAGE_KEY = 'me_cart_v1';

const PRIMARY = '#5B3A2D';
const ACCENT = '#D8B28C';
const SECONDARY = '#A66A3F';
const PAPER = '#FFFFFF';
const INK = '#2B1B15';
const DANGER = '#B54735';

const toastBase = {
  duration: 2400,
  style: {
    fontFamily: 'var(--font-outfit), Outfit, sans-serif',
    fontSize: '13px',
    fontWeight: 500,
    color: INK,
    background: PAPER,
    borderRadius: '10px',
    padding: '10px 14px',
    boxShadow: '0 10px 28px -10px rgba(91,58,45,0.2)',
    border: '1px solid #E8D8C8',
    borderLeft: `3px solid ${PRIMARY}`,
  },
};

function brandToast(message, opts = {}) {
  return toast(
    () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span>{message}</span>
        <span style={{ fontSize: 10, color: SECONDARY, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
          Spiceyard
        </span>
      </div>
    ),
    { ...toastBase, ...opts }
  );
}

const warnStyle = { ...toastBase.style, borderLeft: `3px solid ${ACCENT}` };

function selKey(i) {
  const sel = Array.isArray(i.customSelections) ? i.customSelections : [];
  if (!sel.length) return '';
  return sel.map((s) => `${s.group}:${s.choice}`).sort().join('|');
}

export function formatSelections(i) {
  const sel = Array.isArray(i.customSelections) ? i.customSelections : [];
  return sel
    .filter((s) => s && s.choice)
    .map((s) => (s.group ? `${s.group}: ${s.choice}` : String(s.choice)))
    .join(' · ');
}

const sourceOf = (i) => (i.priceSource === 'discount' ? 'discount' : 'regular');

function sameLine(a, b) {
  return (
    (a.productId || '') === (b.productId || '') &&
    (a.variantId || '') === (b.variantId || '') &&
    (a.size || '') === (b.size || '') &&
    (a.comboId || '') === (b.comboId || '') &&
    (a.packKey || '') === (b.packKey || '') &&
    (a.sleeveType || '') === (b.sleeveType || '') &&
    (a.zipType || '') === (b.zipType || '') &&
    (a.pantOption?.id || '') === (b.pantOption?.id || '') &&
    (a.shawlOption?.id || '') === (b.shawlOption?.id || '') &&
    sourceOf(a) === sourceOf(b) &&
    selKey(a) === selKey(b)
  );
}

function mergeLine(list, item) {
  const idx = list.findIndex((i) => sameLine(i, item));
  const stockLimit = typeof item.stock === 'number' ? item.stock : Infinity;

  if (idx > -1) {
    const currentQty = list[idx].qty;
    if (currentQty >= stockLimit) return { list, status: 'blocked' };

    const desiredQty = currentQty + item.qty;
    const finalQty = Math.min(desiredQty, stockLimit);
    const copy = [...list];
    copy[idx] = {
      ...copy[idx],
      qty: finalQty,
      stock: stockLimit,
      pieces: item.pieces ?? copy[idx].pieces,
    };
    return { list: copy, status: finalQty < desiredQty ? 'clamped' : 'added' };
  }

  if (stockLimit <= 0) return { list, status: 'blocked' };

  const finalQty = Math.min(item.qty, stockLimit);
  return {
    list: [...list, { ...item, qty: finalQty }],
    status: finalQty < item.qty ? 'clamped' : 'added',
  };
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemsRef = useRef([]);

  const commit = useCallback((next) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) commit(parsed);
      }
    } catch {}
    setLoaded(true);
  }, [commit]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback((item, opts = {}) => {
    const { list, status } = mergeLine(itemsRef.current, item);

    if (status === 'blocked') {
      brandToast('Sorry, this item is out of stock', {
        style: { ...toastBase.style, borderLeft: `3px solid ${DANGER}` },
      });
      return false;
    }

    commit(list);

    if (status === 'clamped') {
      brandToast('Only limited stock available. Quantity adjusted.', { style: warnStyle });
    } else {
      brandToast('Added to cart');
    }

    if (opts.openDrawer !== false) setDrawerOpen(true);
    return true;
  }, [commit]);

  const addItems = useCallback((newItems) => {
    let next = itemsRef.current;
    let blockedCount = 0;
    let clampedCount = 0;
    let addedCount = 0;

    for (const item of newItems) {
      const { list, status } = mergeLine(next, item);
      next = list;
      if (status === 'blocked') blockedCount++;
      else {
        addedCount++;
        if (status === 'clamped') clampedCount++;
      }
    }

    if (next !== itemsRef.current) commit(next);

    if (addedCount === 0 && blockedCount > 0) {
      brandToast('Sorry, those items are out of stock', {
        style: { ...toastBase.style, borderLeft: `3px solid ${DANGER}` },
      });
      return;
    }

    if (clampedCount > 0 || blockedCount > 0) {
      brandToast('Added to cart. Some quantities were limited by stock.', { style: warnStyle });
    } else {
      brandToast('Added combo to cart');
    }
    setDrawerOpen(true);
  }, [commit]);

  const updateQty = useCallback((key, qty) => {
    let hitMax = null;

    const next = itemsRef.current.map((i) => {
      if (cartKey(i) !== key) return i;
      const max = typeof i.stock === 'number' ? i.stock : Infinity;
      if (qty > max) hitMax = max;
      return { ...i, qty: Math.max(1, Math.min(qty, max)) };
    });

    commit(next);

    if (hitMax !== null) {
      brandToast(`Only ${hitMax} left in stock`, { style: warnStyle });
    }
  }, [commit]);

  const removeItem = useCallback((key) => {
    commit(itemsRef.current.filter((i) => cartKey(i) !== key));
    brandToast('Removed from cart', { style: warnStyle });
  }, [commit]);

  const setItemStock = useCallback((key, stock) => {
    commit(
      itemsRef.current.map((i) => {
        if (cartKey(i) !== key) return i;
        return { ...i, stock, qty: Math.max(1, Math.min(i.qty, stock)) };
      })
    );
  }, [commit]);

  const clearCart = useCallback(() => {
    commit([]);
  }, [commit]);

  const value = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const totalPieces = totalPiecesOf(items);

    return {
      items,
      addItem,
      addItems,
      updateQty,
      removeItem,
      setItemStock,
      clearCart,
      subtotal,
      count,
      totalPieces,
      drawerOpen,
      openDrawer,
      closeDrawer,
    };
  }, [items, addItem, addItems, updateQty, removeItem, setItemStock, clearCart, drawerOpen, openDrawer, closeDrawer]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function cartKey(i) {
  return [
    i.productId,
    i.variantId,
    i.size,
    i.comboId,
    i.packKey,
    i.sleeveType,
    i.zipType,
    i.pantOption?.id,
    i.shawlOption?.id,
    sourceOf(i) === 'discount' ? 'disc' : '',
    selKey(i),
  ].filter(Boolean).join('-');
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
