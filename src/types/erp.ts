export type RoleView = 'admin' | 'staff';

export type StockType = 'raw' | 'finished';

export interface StockItem {
  id: string;
  code: string;
  name: string;
  type: StockType;
  unit: string;
  qty: number;
  minQty: number;
  price: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Ready to Ship'
  | 'Shipped';

export interface CustomerOrder {
  id: string;
  orderNo: string;
  customerId: string;
  productId: string;
  qty: number;
  deductedQty: number;
  unitPrice: number;
  status: OrderStatus;
  source: 'Admin' | 'Customer Portal';
  createdAt: string;
}

export type PurchaseStatus = 'Ordered' | 'Received';

export interface PurchaseOrder {
  id: string;
  poNo: string;
  materialId: string;
  qty: number;
  unitCost: number;
  note: string;
  status: PurchaseStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  city: string;
  phone: string;
}

export interface ErpState {
  roleView: RoleView;
  activeCustomerId: string;
  companyName: string;
  stock: StockItem[];
  orders: CustomerOrder[];
  purchases: PurchaseOrder[];
  customers: Customer[];
}
