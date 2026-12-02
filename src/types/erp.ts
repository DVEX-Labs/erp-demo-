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

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  desk: string;
  active: boolean;
  createdAt: string;
}

export interface AdminAccount {
  name: string;
  email: string;
  password: string;
}

export interface ErpState {
  roleView: RoleView;
  activeCustomerId: string;
  activeStaffName?: string;
  companyName: string;
  adminAccount: AdminAccount;
  stock: StockItem[];
  orders: CustomerOrder[];
  purchases: PurchaseOrder[];
  customers: Customer[];
  staffMembers: StaffMember[];
}
