import React, { createContext, useContext, useEffect, useState } from 'react';
import { SEED_DATA } from '../data/seedData';
import {
  Customer,
  CustomerOrder,
  ErpState,
  OrderStatus,
  PurchaseOrder,
  RoleView,
  StockItem,
  StockType,
} from '../types/erp';
import { todayISO } from '../utils/format';

const STORAGE_KEY = 'woodberry_designs_erp_v8';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

function cloneSeed(): ErpState {
  return JSON.parse(JSON.stringify(SEED_DATA)) as ErpState;
}

function loadInitialState(): ErpState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw) as ErpState;
    if (!parsed || !Array.isArray(parsed.stock) || !Array.isArray(parsed.orders)) {
      return cloneSeed();
    }
    if (parsed.roleView !== 'admin' && parsed.roleView !== 'staff') {
      parsed.roleView = 'admin';
    }
    return parsed;
  } catch {
    return cloneSeed();
  }
}

function nextCode(existing: string[], prefix: string, start: number): string {
  let max = start - 1;
  for (const item of existing) {
    const m = item.match(/\d+$/);
    if (m) {
      const val = parseInt(m[0], 10);
      if (!Number.isNaN(val) && val > max) max = val;
    }
  }
  return `${prefix}-${max + 1}`;
}

interface ErpContextValue {
  state: ErpState;
  toasts: ToastMessage[];
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  setRoleView: (role: RoleView) => void;
  setActiveCustomerId: (id: string) => void;
  resetDemo: () => void;
  addStockItem: (input: {
    name: string;
    type: StockType;
    qty: number;
    price: number;
    unit?: string;
  }) => void;
  changeStockQty: (itemId: string, delta: number) => void;
  deleteStockItem: (itemId: string) => void;
  createOrder: (input: {
    customerId: string;
    productId: string;
    qty: number;
    source: 'Admin' | 'Customer Portal';
  }) => void;
  createStaffOrder: (input: {
    existingCustomerId?: string;
    customerName: string;
    phone: string;
    city: string;
    productId: string;
    qty: number;
  }) => void;
  updateOrderQty: (orderId: string, nextQty: number) => void;
  setOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;
  createPurchase: (input: {
    materialId: string;
    qty: number;
    unitCost?: number;
    note?: string;
    receiveImmediately?: boolean;
  }) => void;
  quickReorder: (materialId: string, customQty?: number) => void;
  receivePurchase: (poId: string) => void;
  deletePurchase: (poId: string) => void;
  addCustomer: (input: { name: string; city: string; phone: string }) => void;
  deleteCustomer: (customerId: string) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ErpState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const setRoleView = (roleView: RoleView) => {
    setState((prev) => ({ ...prev, roleView }));
  };

  const setActiveCustomerId = (activeCustomerId: string) => {
    setState((prev) => ({ ...prev, activeCustomerId }));
  };

  const resetDemo = () => {
    const fresh = cloneSeed();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    notify('Demo data reset to clean state.', 'info');
  };

  const addStockItem = (input: {
    name: string;
    type: StockType;
    qty: number;
    price: number;
    unit?: string;
  }) => {
    const prefix = input.type === 'raw' ? 'RM' : 'FG';
    const existingCodes = state.stock
      .filter((s) => s.type === input.type)
      .map((s) => s.code);
    const code = nextCode(existingCodes, prefix, input.type === 'raw' ? 101 : 201);

    const newItem: StockItem = {
      id: `stk-${Date.now()}`,
      code,
      name: input.name.trim(),
      type: input.type,
      unit: input.unit?.trim() || (input.type === 'raw' ? 'pcs' : 'units'),
      qty: Math.max(0, Number(input.qty) || 0),
      minQty: input.type === 'raw' ? 20 : 4,
      price: Math.max(0, Number(input.price) || 0),
    };

    setState((prev) => ({
      ...prev,
      stock: [newItem, ...prev.stock],
    }));
    notify(`Added ${newItem.name} (${newItem.code}) to Stock.`);
  };

  const changeStockQty = (itemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      stock: prev.stock.map((s) =>
        s.id === itemId ? { ...s, qty: Math.max(0, s.qty + delta) } : s
      ),
    }));
  };

  const deleteStockItem = (itemId: string) => {
    const target = state.stock.find((s) => s.id === itemId);
    setState((prev) => ({
      ...prev,
      stock: prev.stock.filter((s) => s.id !== itemId),
    }));
    notify(`Removed "${target?.name ?? 'item'}" from Stock.`, 'info');
  };

  const createOrder = (input: {
    customerId: string;
    productId: string;
    qty: number;
    source: 'Admin' | 'Customer Portal';
  }) => {
    const prod = state.stock.find((s) => s.id === input.productId);
    if (!prod) return;
    const requestedQty = Math.max(1, Number(input.qty) || 1);
    const takeFromStock = Math.min(prod.qty, requestedQty);
    const orderNo = nextCode(
      state.orders.map((o) => o.orderNo),
      'ORD',
      500
    );
    const newOrder: CustomerOrder = {
      id: `ord-${Date.now()}`,
      orderNo,
      customerId: input.customerId,
      productId: input.productId,
      qty: requestedQty,
      deductedQty: takeFromStock,
      unitPrice: prod.price,
      status: takeFromStock === requestedQty ? 'Ready to Ship' : 'Pending',
      source: input.source,
      createdAt: todayISO(),
    };
    setState((prev) => ({
      ...prev,
      stock: prev.stock.map((s) =>
        s.id === input.productId
          ? { ...s, qty: Math.max(0, s.qty - takeFromStock) }
          : s
      ),
      orders: [newOrder, ...prev.orders],
    }));

    if (takeFromStock === requestedQty) {
      notify(
        `Order ${orderNo} created! ${takeFromStock} × ${prod.name} auto-deducted from Stock.`
      );
    } else {
      const short = requestedQty - takeFromStock;
      notify(
        `Order ${orderNo} created (${takeFromStock} deducted from Stock, short ${short} — needs restock).`,
        'warning'
      );
    }
  };

  const createStaffOrder = (input: {
    existingCustomerId?: string;
    customerName: string;
    phone: string;
    city: string;
    productId: string;
    qty: number;
  }) => {
    const prod = state.stock.find((s) => s.id === input.productId);
    const cleanName = input.customerName.trim();
    if (!prod || !cleanName) return;

    const requestedQty = Math.max(1, Number(input.qty) || 1);
    const takeFromStock = Math.min(prod.qty, requestedQty);
    const orderNo = nextCode(
      state.orders.map((o) => o.orderNo),
      'ORD',
      500
    );

    const matchedExisting =
      (input.existingCustomerId
        ? state.customers.find((c) => c.id === input.existingCustomerId)
        : undefined) ??
      state.customers.find(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase()
      );

    const newCust: Customer | null = matchedExisting
      ? null
      : {
          id: `cust-${Date.now()}`,
          name: cleanName,
          city: input.city.trim() || 'Local',
          phone: input.phone.trim() || '—',
        };

    const customerId = matchedExisting?.id ?? newCust!.id;

    const newOrder: CustomerOrder = {
      id: `ord-${Date.now() + 1}`,
      orderNo,
      customerId,
      productId: input.productId,
      qty: requestedQty,
      deductedQty: takeFromStock,
      unitPrice: prod.price,
      status: takeFromStock === requestedQty ? 'Ready to Ship' : 'Pending',
      source: 'Admin',
      createdAt: todayISO(),
    };

    setState((prev) => ({
      ...prev,
      customers: newCust ? [newCust, ...prev.customers] : prev.customers,
      stock: prev.stock.map((s) =>
        s.id === input.productId
          ? { ...s, qty: Math.max(0, s.qty - takeFromStock) }
          : s
      ),
      orders: [newOrder, ...prev.orders],
    }));

    if (takeFromStock === requestedQty) {
      notify(
        `Order ${orderNo} for ${cleanName} saved! ${takeFromStock} × ${prod.name} deducted from Stock.`
      );
    } else {
      const short = requestedQty - takeFromStock;
      notify(
        `Order ${orderNo} for ${cleanName} saved (${takeFromStock} deducted, short ${short} — needs restock).`,
        'warning'
      );
    }
  };

  const updateOrderQty = (orderId: string, nextQtyInput: number) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status === 'Shipped') return;
    const nextQty = Math.max(1, Math.round(nextQtyInput));
    if (nextQty === order.qty) return;

    const prod = state.stock.find((s) => s.id === order.productId);
    if (!prod) return;

    let stockDelta = 0;
    let nextDeducted = order.deductedQty;

    if (nextQty > order.deductedQty) {
      const needMore = nextQty - order.deductedQty;
      const take = Math.min(prod.qty, needMore);
      stockDelta = -take;
      nextDeducted = order.deductedQty + take;
    } else if (nextQty < order.deductedQty) {
      const returnQty = order.deductedQty - nextQty;
      stockDelta = returnQty;
      nextDeducted = nextQty;
    }

    const nextStatus: OrderStatus =
      nextDeducted >= nextQty
        ? order.status === 'Pending'
          ? 'Ready to Ship'
          : order.status
        : 'Pending';

    setState((prev) => ({
      ...prev,
      stock: prev.stock.map((s) =>
        s.id === order.productId
          ? { ...s, qty: Math.max(0, s.qty + stockDelta) }
          : s
      ),
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, qty: nextQty, deductedQty: nextDeducted, status: nextStatus }
          : o
      ),
    }));

    if (stockDelta < 0) {
      notify(
        `${order.orderNo} updated to ${nextQty} (${Math.abs(stockDelta)} auto-deducted from Stock).`
      );
    } else if (stockDelta > 0) {
      notify(
        `${order.orderNo} updated to ${nextQty} (+${stockDelta} returned to Stock).`,
        'info'
      );
    } else {
      notify(
        `${order.orderNo} updated to ${nextQty} (short ${nextQty - nextDeducted}).`,
        'warning'
      );
    }
  };

  const setOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    if (nextStatus === 'Shipped' && order.status !== 'Shipped') {
      const prod = state.stock.find((s) => s.id === order.productId);
      const stillNeeded = Math.max(0, order.qty - order.deductedQty);
      if (stillNeeded > 0 && (!prod || prod.qty < stillNeeded)) {
        notify(
          `Cannot ship ${order.orderNo}: need ${stillNeeded} more units in Stock (have ${prod?.qty ?? 0}). Restock first.`,
          'error'
        );
        return;
      }

      setState((prev) => ({
        ...prev,
        stock: prev.stock.map((s) =>
          s.id === order.productId
            ? { ...s, qty: Math.max(0, s.qty - stillNeeded) }
            : s
        ),
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Shipped', deductedQty: o.qty }
            : o
        ),
      }));
      notify(
        stillNeeded > 0
          ? `${order.orderNo} shipped & remaining ${stillNeeded} deducted from Stock.`
          : `${order.orderNo} marked Shipped.`
      );
      return;
    }

    if (nextStatus === 'Ready to Ship') {
      const prod = state.stock.find((s) => s.id === order.productId);
      const stillNeeded = Math.max(0, order.qty - order.deductedQty);
      const take = prod ? Math.min(prod.qty, stillNeeded) : 0;
      const nextDeducted = order.deductedQty + take;
      if (nextDeducted < order.qty) {
        notify(
          `Not enough stock for ${order.orderNo}. Still short ${order.qty - nextDeducted} units.`,
          'error'
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        stock: prev.stock.map((s) =>
          s.id === order.productId ? { ...s, qty: Math.max(0, s.qty - take) } : s
        ),
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: 'Ready to Ship', deductedQty: nextDeducted }
            : o
        ),
      }));
      notify(`${order.orderNo} ready to ship.`);
      return;
    }

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus } : o
      ),
    }));
    notify(`${order.orderNo} updated to ${nextStatus}.`, 'info');
  };

  const deleteOrder = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    const restoreQty =
      target && target.status !== 'Shipped' ? target.deductedQty : 0;

    setState((prev) => ({
      ...prev,
      stock:
        restoreQty > 0 && target
          ? prev.stock.map((s) =>
              s.id === target.productId ? { ...s, qty: s.qty + restoreQty } : s
            )
          : prev.stock,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
    notify(
      restoreQty > 0
        ? `Removed ${target?.orderNo ?? ''} & returned ${restoreQty} units to Stock.`
        : `Removed order ${target?.orderNo ?? ''}.`,
      'info'
    );
  };

  const createPurchase = (input: {
    materialId: string;
    qty: number;
    unitCost?: number;
    note?: string;
    receiveImmediately?: boolean;
  }) => {
    const mat = state.stock.find((s) => s.id === input.materialId);
    if (!mat) return;
    const poNo = nextCode(
      state.purchases.map((p) => p.poNo),
      'PUR',
      200
    );
    const addedQty = Math.max(1, Number(input.qty) || 1);
    const immediate = input.receiveImmediately ?? true;
    const newPo: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNo,
      materialId: input.materialId,
      qty: addedQty,
      unitCost:
        input.unitCost !== undefined && input.unitCost >= 0
          ? Number(input.unitCost)
          : mat.price,
      note: input.note?.trim() || 'Direct Factory Purchase',
      status: immediate ? 'Received' : 'Ordered',
      createdAt: todayISO(),
    };
    setState((prev) => ({
      ...prev,
      stock: immediate
        ? prev.stock.map((s) =>
            s.id === input.materialId ? { ...s, qty: s.qty + addedQty } : s
          )
        : prev.stock,
      purchases: [newPo, ...prev.purchases],
    }));
    notify(
      immediate
        ? `${poNo} recorded! +${addedQty} ${mat.name} added to Stock.`
        : `Scheduled restock ${poNo} for ${addedQty} × ${mat.name}.`
    );
  };

  const quickReorder = (materialId: string, customQty?: number) => {
    const mat = state.stock.find((s) => s.id === materialId);
    if (!mat) return;
    const qty =
      customQty && customQty > 0
        ? customQty
        : Math.max(25, mat.minQty * 2 - mat.qty);
    createPurchase({
      materialId: mat.id,
      qty,
      unitCost: mat.price,
      note: 'Quick restock from alert',
      receiveImmediately: true,
    });
  };

  const receivePurchase = (poId: string) => {
    const po = state.purchases.find((p) => p.id === poId);
    if (!po || po.status === 'Received') return;

    setState((prev) => ({
      ...prev,
      stock: prev.stock.map((s) =>
        s.id === po.materialId ? { ...s, qty: s.qty + po.qty } : s
      ),
      purchases: prev.purchases.map((p) =>
        p.id === poId ? { ...p, status: 'Received' } : p
      ),
    }));
    const mat = state.stock.find((s) => s.id === po.materialId);
    notify(`${po.poNo} received! +${po.qty} ${mat?.name ?? ''} added to Stock.`);
  };

  const deletePurchase = (poId: string) => {
    const target = state.purchases.find((p) => p.id === poId);
    const revertQty = target?.status === 'Received' ? target.qty : 0;
    setState((prev) => ({
      ...prev,
      stock:
        revertQty > 0 && target
          ? prev.stock.map((s) =>
              s.id === target.materialId
                ? { ...s, qty: Math.max(0, s.qty - revertQty) }
                : s
            )
          : prev.stock,
      purchases: prev.purchases.filter((p) => p.id !== poId),
    }));
    notify(`Removed ${target?.poNo ?? 'purchase'}.`, 'info');
  };

  const addCustomer = (input: { name: string; city: string; phone: string }) => {
    const cust: Customer = {
      id: `cust-${Date.now()}`,
      name: input.name.trim(),
      city: input.city.trim() || 'Mumbai',
      phone: input.phone.trim() || '+91 98000 00000',
    };
    setState((prev) => ({ ...prev, customers: [cust, ...prev.customers] }));
    notify(`Customer "${cust.name}" added.`);
  };

  const deleteCustomer = (customerId: string) => {
    const target = state.customers.find((c) => c.id === customerId);
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== customerId),
    }));
    notify(`Removed customer "${target?.name ?? ''}".`, 'info');
  };

  return (
    <ErpContext.Provider
      value={{
        state,
        toasts,
        notify,
        dismissToast,
        setRoleView,
        setActiveCustomerId,
        resetDemo,
        addStockItem,
        changeStockQty,
        deleteStockItem,
        createOrder,
        createStaffOrder,
        updateOrderQty,
        setOrderStatus,
        deleteOrder,
        createPurchase,
        quickReorder,
        receivePurchase,
        deletePurchase,
        addCustomer,
        deleteCustomer,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErpStore(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErpStore must be used inside ErpProvider');
  return ctx;
}
