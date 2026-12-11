import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type {
  Activity,
  AppNotification,
  Customer,
  Product,
  Purchase,
  Sale,
  Supplier,
  User,
} from '@/types';
import type { StockMovement } from '@/services/inventoryService';
import type { LedgerTransaction } from '@/services/transactionService';

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const PREVIEW_USER: User = {
  id: 'user-preview',
  name: 'Ahmad Mustafah',
  email: 'ahmad@coretech.local',
  phone: '+92 300 555 0142',
  company: 'CoreTech Enterprise',
  role: 'admin',
  createdAt: hoursAgo(24 * 40),
};

const products: Product[] = [
  {
    id: 'prd-1',
    name: 'Ledger Notebook',
    sku: 'CT-NB-001',
    category: 'Stationery',
    unit: 'Piece',
    price: 850,
    costPrice: 420,
    stockQuantity: 48,
    lowStockThreshold: 12,
    description: 'Hardcover accounts notebook',
    createdAt: hoursAgo(24 * 20),
    updatedAt: hoursAgo(6),
  },
  {
    id: 'prd-2',
    name: 'Thermal Paper Roll',
    sku: 'CT-TP-080',
    category: 'Stationery',
    unit: 'Pack',
    price: 320,
    costPrice: 180,
    stockQuantity: 8,
    lowStockThreshold: 15,
    description: '80mm receipt rolls',
    createdAt: hoursAgo(24 * 18),
    updatedAt: hoursAgo(4),
  },
  {
    id: 'prd-3',
    name: 'Barcode Scanner',
    sku: 'CT-SC-210',
    category: 'Electronics',
    unit: 'Piece',
    price: 14500,
    costPrice: 9800,
    stockQuantity: 6,
    lowStockThreshold: 2,
    description: 'USB handheld scanner',
    createdAt: hoursAgo(24 * 12),
    updatedAt: hoursAgo(30),
  },
  {
    id: 'prd-4',
    name: 'Packing Tape',
    sku: 'CT-PK-044',
    category: 'Packaging',
    unit: 'Box',
    price: 1900,
    costPrice: 1100,
    stockQuantity: 22,
    lowStockThreshold: 6,
    createdAt: hoursAgo(24 * 9),
    updatedAt: hoursAgo(12),
  },
];

const customers: Customer[] = [
  {
    id: 'cus-1',
    name: 'Hira Traders',
    email: 'orders@hiratraders.com',
    phone: '+92 321 440 2211',
    company: 'Hira Traders',
    address: 'Saddar, Karachi',
    totalPurchases: 2,
    createdAt: hoursAgo(24 * 15),
  },
  {
    id: 'cus-2',
    name: 'Northline Mart',
    email: 'buyer@northline.pk',
    phone: '+92 333 780 1190',
    company: 'Northline Mart',
    address: 'Gulberg, Lahore',
    totalPurchases: 1,
    createdAt: hoursAgo(24 * 8),
  },
  {
    id: 'cus-3',
    name: 'Sana Retail',
    email: 'sana@sanaretail.com',
    phone: '+92 345 220 9088',
    company: 'Sana Retail',
    address: 'Blue Area, Islamabad',
    totalPurchases: 0,
    createdAt: hoursAgo(24 * 3),
  },
];

const suppliers: Supplier[] = [
  {
    id: 'sup-1',
    name: 'PaperMill Co',
    email: 'sales@papermill.co',
    phone: '+92 21 3456 7788',
    company: 'PaperMill Co',
    address: 'SITE, Karachi',
    totalPurchases: 1,
    createdAt: hoursAgo(24 * 22),
  },
  {
    id: 'sup-2',
    name: 'Vertex Devices',
    email: 'hello@vertexdevices.com',
    phone: '+92 42 111 220 330',
    company: 'Vertex Devices',
    address: 'Johar Town, Lahore',
    totalPurchases: 1,
    createdAt: hoursAgo(24 * 11),
  },
];

const sales: Sale[] = [
  {
    id: 'sal-1',
    invoiceNumber: 'SAL-1001',
    customerId: 'cus-1',
    customerName: 'Hira Traders',
    items: [
      {
        productId: 'prd-1',
        productName: 'Ledger Notebook',
        quantity: 10,
        price: 850,
        discount: 0,
        tax: 0,
        total: 8500,
      },
    ],
    subtotal: 8500,
    discount: 0,
    tax: 0,
    totalAmount: 8500,
    paymentStatus: 'paid',
    notes: 'Counter sale',
    createdAt: hoursAgo(26),
  },
  {
    id: 'sal-2',
    invoiceNumber: 'SAL-1002',
    customerId: 'cus-2',
    customerName: 'Northline Mart',
    items: [
      {
        productId: 'prd-3',
        productName: 'Barcode Scanner',
        quantity: 1,
        price: 14500,
        discount: 500,
        tax: 0,
        total: 14000,
      },
    ],
    subtotal: 14500,
    discount: 500,
    tax: 0,
    totalAmount: 14000,
    paymentStatus: 'partial',
    createdAt: hoursAgo(8),
  },
  {
    id: 'sal-3',
    invoiceNumber: 'SAL-1003',
    customerId: 'cus-1',
    customerName: 'Hira Traders',
    items: [
      {
        productId: 'prd-2',
        productName: 'Thermal Paper Roll',
        quantity: 6,
        price: 320,
        discount: 0,
        tax: 0,
        total: 1920,
      },
    ],
    subtotal: 1920,
    discount: 0,
    tax: 0,
    totalAmount: 1920,
    paymentStatus: 'pending',
    createdAt: hoursAgo(2),
  },
];

const purchases: Purchase[] = [
  {
    id: 'pur-1',
    purchaseNumber: 'PUR-2001',
    supplierId: 'sup-1',
    supplierName: 'PaperMill Co',
    items: [
      {
        productId: 'prd-1',
        productName: 'Ledger Notebook',
        quantity: 40,
        purchasePrice: 420,
        total: 16800,
      },
    ],
    totalAmount: 16800,
    status: 'received',
    notes: 'Opening stock',
    createdAt: hoursAgo(24 * 6),
  },
  {
    id: 'pur-2',
    purchaseNumber: 'PUR-2002',
    supplierId: 'sup-2',
    supplierName: 'Vertex Devices',
    items: [
      {
        productId: 'prd-3',
        productName: 'Barcode Scanner',
        quantity: 4,
        purchasePrice: 9800,
        total: 39200,
      },
    ],
    totalAmount: 39200,
    status: 'pending',
    createdAt: hoursAgo(20),
  },
];

const notifications: AppNotification[] = [
  {
    id: 'ntf-1',
    type: 'low_stock',
    title: 'Low stock',
    message: 'Thermal Paper Roll is below its reorder point.',
    read: false,
    createdAt: hoursAgo(3),
    relatedType: 'product',
    relatedId: 'prd-2',
  },
  {
    id: 'ntf-2',
    type: 'sale_completed',
    title: 'Sale recorded',
    message: 'SAL-1002 for Northline Mart is waiting on the balance.',
    read: false,
    createdAt: hoursAgo(8),
    relatedType: 'sale',
    relatedId: 'sal-2',
  },
  {
    id: 'ntf-3',
    type: 'purchase_completed',
    title: 'Purchase received',
    message: 'PUR-2001 from PaperMill Co is in stock.',
    read: true,
    createdAt: hoursAgo(24 * 6),
    relatedType: 'purchase',
    relatedId: 'pur-1',
  },
];

const movements: StockMovement[] = [
  {
    id: 'mov-1',
    productId: 'prd-1',
    type: 'purchase',
    direction: 'in',
    quantity: 40,
    previousQuantity: 18,
    newQuantity: 58,
    note: 'PUR-2001',
    createdAt: hoursAgo(24 * 6),
  },
  {
    id: 'mov-2',
    productId: 'prd-1',
    type: 'sale',
    direction: 'out',
    quantity: 10,
    previousQuantity: 58,
    newQuantity: 48,
    note: 'SAL-1001',
    createdAt: hoursAgo(26),
  },
];

const activities: Activity[] = [
  {
    id: 'act-1',
    type: 'sale',
    action: 'created',
    title: 'Sale created',
    description: 'SAL-1003 issued to Hira Traders',
    timestamp: hoursAgo(2),
    entityType: 'sale',
    entityId: 'sal-3',
    entityName: 'Hira Traders',
    entityReference: 'SAL-1003',
    status: 'pending',
    actor: { id: PREVIEW_USER.id, name: PREVIEW_USER.name, role: 'admin' },
  },
  {
    id: 'act-2',
    type: 'sale',
    action: 'created',
    title: 'Sale created',
    description: 'SAL-1002 issued to Northline Mart',
    timestamp: hoursAgo(8),
    entityType: 'sale',
    entityId: 'sal-2',
    entityReference: 'SAL-1002',
    status: 'partial',
    actor: { id: PREVIEW_USER.id, name: PREVIEW_USER.name, role: 'admin' },
  },
  {
    id: 'act-3',
    type: 'product',
    action: 'alert',
    title: 'Low stock',
    description: 'Thermal Paper Roll needs a reorder',
    timestamp: hoursAgo(3),
    entityType: 'product',
    entityId: 'prd-2',
    entityName: 'Thermal Paper Roll',
    actor: { id: PREVIEW_USER.id, name: PREVIEW_USER.name, role: 'admin' },
  },
  {
    id: 'act-4',
    type: 'purchase',
    action: 'created',
    title: 'Purchase created',
    description: 'PUR-2002 from Vertex Devices',
    timestamp: hoursAgo(20),
    entityType: 'purchase',
    entityId: 'pur-2',
    entityReference: 'PUR-2002',
    status: 'pending',
    actor: { id: PREVIEW_USER.id, name: PREVIEW_USER.name, role: 'admin' },
  },
];

const users: User[] = [
  PREVIEW_USER,
  {
    id: 'user-2',
    name: 'Sara Khan',
    email: 'sara@coretech.local',
    phone: '+92 301 222 3344',
    company: 'CoreTech Enterprise',
    role: 'manager',
    createdAt: hoursAgo(24 * 14),
  },
];

const business = {
  id: 'biz-1',
  name: 'CoreTech Enterprise',
  email: 'hello@coretech.local',
  phone: '+92 21 111 000 222',
};

const settings = {
  id: 'settings-1',
  themeMode: 'light' as const,
  language: 'en' as const,
  notificationsEnabled: true,
  dateFormat: 'dmy' as const,
  currencyDisplay: 'code' as const,
  sessionTimeout: '30' as const,
  lowStockAlerts: true,
};

const categories = [
  { id: 'cat-1', name: 'Stationery' },
  { id: 'cat-2', name: 'Electronics' },
  { id: 'cat-3', name: 'Packaging' },
];

const units = ['Piece', 'Kg', 'Liter', 'Box', 'Pack', 'Dozen'];

let sequence = 3000;

const nextId = (prefix: string) => {
  sequence += 1;
  return `${prefix}-${sequence}`;
};

const includes = (value: string | undefined, query: string) =>
  (value || '').toLowerCase().includes(query);

const readBody = (data: unknown) => {
  if (data == null || data === '') {
    return {} as Record<string, unknown>;
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as Record<string, unknown>;
    } catch {
      return {} as Record<string, unknown>;
    }
  }
  if (typeof data === 'object') {
    return data as Record<string, unknown>;
  }
  return {} as Record<string, unknown>;
};

const normalizePath = (url?: string, baseURL?: string) => {
  let path = url || '/';
  if (baseURL && path.startsWith(baseURL)) {
    path = path.slice(baseURL.length);
  }
  path = path.split('?')[0];
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }
  return path.replace(/^\/api\/v1/, '').replace(/^\/api/, '') || '/';
};

const envelope = (data: unknown, extra: Record<string, unknown> = {}) => ({
  success: true,
  message: 'OK',
  data,
  ...extra,
});

const pageOf = <T>(items: T[], params: Record<string, unknown>) => {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Number(params.limit) || items.length || 50);
  const start = (page - 1) * limit;
  return envelope(items.slice(start, start + limit), {
    total: items.length,
    page,
    limit,
  });
};

const searchText = (params: Record<string, unknown>) =>
  String(params.search || '').trim().toLowerCase();

const remember = (activity: Activity) => {
  activities.unshift(activity);
};

const summary = () => ({
  totalProducts: products.length,
  totalSales: sales.length,
  totalPurchases: purchases.length,
  totalCustomers: customers.length,
  lowStockCount: products.filter(item => item.stockQuantity <= item.lowStockThreshold).length,
  salesAmount: sales.reduce((sum, item) => sum + item.totalAmount, 0),
  purchasesAmount: purchases.reduce((sum, item) => sum + item.totalAmount, 0),
});

const ledger = (): LedgerTransaction[] => [
  ...sales.map(item => ({
    id: `tx-${item.id}`,
    relatedId: item.id,
    type: 'Sale' as const,
    ref: item.invoiceNumber,
    party: item.customerName,
    amount: item.totalAmount,
    status: item.paymentStatus,
    timestamp: item.createdAt,
  })),
  ...purchases.map(item => ({
    id: `tx-${item.id}`,
    relatedId: item.id,
    type: 'Purchase' as const,
    ref: item.purchaseNumber,
    party: item.supplierName,
    amount: item.totalAmount,
    status: item.status === 'received' ? ('received' as const) : item.status === 'cancelled' ? ('cancelled' as const) : ('pending' as const),
    timestamp: item.createdAt,
  })),
];

const filterLedger = (params: Record<string, unknown>) => {
  const query = searchText(params);
  const type = params.type ? String(params.type) : '';
  const status = params.status ? String(params.status) : '';
  const filtered = ledger().filter(item => {
    const haystack = `${item.ref} ${item.party}`.toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (type && item.type !== type) return false;
    if (status && item.status !== status) return false;
    return true;
  });
  filtered.sort((a, b) => {
    const delta = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    return params.sort === 'asc' ? delta : -delta;
  });
  return filtered;
};

const findById = <T extends { id: string }>(items: T[], id: string) =>
  items.find(item => item.id === id);

const notFound = () => envelope(null);

const dispatchPreview = (
  method: string,
  path: string,
  params: Record<string, unknown>,
  body: Record<string, unknown>,
) => {
  if (path === '/auth/login' || path === '/auth/register') {
    return envelope({
      user: PREVIEW_USER,
      tokens: { accessToken: 'preview-access', refreshToken: 'preview-refresh' },
    });
  }
  if (path === '/auth/me' && method === 'get') {
    return envelope(PREVIEW_USER);
  }
  if (path === '/auth/profile' && method === 'put') {
    Object.assign(PREVIEW_USER, body);
    return envelope(PREVIEW_USER);
  }
  if (path.startsWith('/auth/')) {
    return envelope({ verified: true });
  }

  if (path === '/dashboard/summary') {
    return envelope(summary());
  }
  if (path === '/dashboard/activities') {
    const query = searchText(params);
    const type = params.type ? String(params.type) : '';
    const items = activities.filter(item => {
      if (type && item.type !== type) return false;
      if (!query) return true;
      return includes(item.title, query) || includes(item.description, query);
    });
    return pageOf(items, params);
  }

  if (path === '/products/categories') {
    return envelope(categories);
  }
  if (path === '/products/units') {
    return envelope(units);
  }
  if (path === '/categories' && method === 'get') {
    return envelope(categories);
  }
  if (path === '/categories' && method === 'post') {
    const created = { id: nextId('cat'), name: String(body.name || 'Category') };
    categories.push(created);
    return envelope(created);
  }

  if (path === '/products' && method === 'get') {
    const query = searchText(params);
    const category = params.category ? String(params.category) : '';
    return envelope(
      products.filter(item => {
        if (category && item.category !== category) return false;
        if (!query) return true;
        return includes(item.name, query) || includes(item.sku, query);
      }),
    );
  }
  if (path === '/products' && method === 'post') {
    const now = new Date().toISOString();
    const created: Product = {
      id: nextId('prd'),
      name: String(body.name || 'New product'),
      sku: String(body.sku || `CT-${sequence}`),
      category: String(body.category || 'General'),
      unit: String(body.unit || 'Piece'),
      price: Number(body.price) || 0,
      costPrice: Number(body.costPrice) || 0,
      stockQuantity: Number(body.stockQuantity) || 0,
      lowStockThreshold: Number(body.lowStockThreshold) || 0,
      description: body.description ? String(body.description) : undefined,
      createdAt: now,
      updatedAt: now,
    };
    products.unshift(created);
    return envelope(created);
  }
  if (path.startsWith('/products/')) {
    const id = path.split('/')[2];
    const product = findById(products, id);
    if (!product) return notFound();
    if (method === 'delete') {
      products.splice(products.indexOf(product), 1);
      return envelope({ id });
    }
    if (method === 'put') {
      Object.assign(product, body, { updatedAt: new Date().toISOString() });
    }
    return envelope(product);
  }

  if (path === '/customers' && method === 'get') {
    const query = searchText(params);
    return envelope(
      customers.filter(item => !query || includes(item.name, query) || includes(item.email, query)),
    );
  }
  if (path === '/customers' && method === 'post') {
    const created: Customer = {
      id: nextId('cus'),
      name: String(body.name || 'Customer'),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      address: body.address ? String(body.address) : undefined,
      company: body.company ? String(body.company) : undefined,
      totalPurchases: 0,
      createdAt: new Date().toISOString(),
    };
    customers.unshift(created);
    return envelope(created);
  }
  if (path.startsWith('/customers/')) {
    const customer = findById(customers, path.split('/')[2]);
    if (!customer) return notFound();
    if (method === 'delete') {
      customers.splice(customers.indexOf(customer), 1);
      return envelope({ id: customer.id });
    }
    if (method === 'put') Object.assign(customer, body);
    return envelope(customer);
  }

  if (path === '/suppliers' && method === 'get') {
    const query = searchText(params);
    return envelope(
      suppliers.filter(item => !query || includes(item.name, query) || includes(item.email, query)),
    );
  }
  if (path === '/suppliers' && method === 'post') {
    const created: Supplier = {
      id: nextId('sup'),
      name: String(body.name || 'Supplier'),
      email: String(body.email || ''),
      phone: String(body.phone || ''),
      address: body.address ? String(body.address) : undefined,
      company: body.company ? String(body.company) : undefined,
      totalPurchases: 0,
      createdAt: new Date().toISOString(),
    };
    suppliers.unshift(created);
    return envelope(created);
  }
  if (path.startsWith('/suppliers/')) {
    const supplier = findById(suppliers, path.split('/')[2]);
    if (!supplier) return notFound();
    if (method === 'delete') {
      suppliers.splice(suppliers.indexOf(supplier), 1);
      return envelope({ id: supplier.id });
    }
    if (method === 'put') Object.assign(supplier, body);
    return envelope(supplier);
  }

  if (path === '/sales' && method === 'get') {
    const query = searchText(params);
    const status = params.paymentStatus ? String(params.paymentStatus) : '';
    const items = sales.filter(item => {
      if (status && item.paymentStatus !== status) return false;
      if (!query) return true;
      return includes(item.invoiceNumber, query) || includes(item.customerName, query);
    });
    return pageOf(items, params);
  }
  if (path === '/sales' && method === 'post') {
    const customer = findById(customers, String(body.customerId || ''));
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = rawItems.map(entry => {
      const row = entry as Record<string, unknown>;
      const product = findById(products, String(row.productId || ''));
      const quantity = Number(row.quantity) || 0;
      const price = Number(row.price) || product?.price || 0;
      const discount = Number(row.discount) || 0;
      const tax = Number(row.tax) || 0;
      if (product) {
        product.stockQuantity = Math.max(0, product.stockQuantity - quantity);
        product.updatedAt = new Date().toISOString();
      }
      return {
        productId: String(row.productId || ''),
        productName: product?.name || 'Item',
        quantity,
        price,
        discount,
        tax,
        total: quantity * price - discount + tax,
      };
    });
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const created: Sale = {
      id: nextId('sal'),
      invoiceNumber: `SAL-${1000 + sales.length + 1}`,
      customerId: String(body.customerId || ''),
      customerName: customer?.name || 'Customer',
      items,
      subtotal,
      discount: Number(body.discount) || 0,
      tax: Number(body.tax) || 0,
      totalAmount: Math.max(0, subtotal - (Number(body.discount) || 0) + (Number(body.tax) || 0)),
      paymentStatus: (body.paymentStatus as Sale['paymentStatus']) || 'pending',
      notes: body.notes ? String(body.notes) : undefined,
      createdAt: new Date().toISOString(),
    };
    sales.unshift(created);
    if (customer) customer.totalPurchases = (customer.totalPurchases || 0) + 1;
    remember({
      id: nextId('act'),
      type: 'sale',
      action: 'created',
      title: 'Sale created',
      description: `${created.invoiceNumber} issued to ${created.customerName}`,
      timestamp: created.createdAt,
      entityType: 'sale',
      entityId: created.id,
      entityReference: created.invoiceNumber,
      status: created.paymentStatus,
      actor: { id: PREVIEW_USER.id, name: PREVIEW_USER.name, role: 'admin' },
    });
    return envelope(created);
  }
  if (path.startsWith('/sales/')) {
    const sale = findById(sales, path.split('/')[2]);
    if (!sale) return notFound();
    if (method === 'delete') {
      sales.splice(sales.indexOf(sale), 1);
      return envelope({ id: sale.id });
    }
    if (method === 'put' && body.paymentStatus) {
      sale.paymentStatus = body.paymentStatus as Sale['paymentStatus'];
    }
    return envelope(sale);
  }

  if (path === '/purchases' && method === 'get') {
    const query = searchText(params);
    const status = params.status ? String(params.status) : '';
    const items = purchases.filter(item => {
      if (status && item.status !== status) return false;
      if (!query) return true;
      return includes(item.purchaseNumber, query) || includes(item.supplierName, query);
    });
    return pageOf(items, params);
  }
  if (path === '/purchases' && method === 'post') {
    const supplier = findById(suppliers, String(body.supplierId || ''));
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = rawItems.map(entry => {
      const row = entry as Record<string, unknown>;
      const product = findById(products, String(row.productId || ''));
      const quantity = Number(row.quantity) || 0;
      const purchasePrice = Number(row.purchasePrice) || product?.costPrice || 0;
      return {
        productId: String(row.productId || ''),
        productName: product?.name || 'Item',
        quantity,
        purchasePrice,
        total: quantity * purchasePrice,
      };
    });
    const created: Purchase = {
      id: nextId('pur'),
      purchaseNumber: `PUR-${2000 + purchases.length + 1}`,
      supplierId: String(body.supplierId || ''),
      supplierName: supplier?.name || 'Supplier',
      items,
      totalAmount: items.reduce((sum, item) => sum + item.total, 0),
      notes: body.notes ? String(body.notes) : undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    purchases.unshift(created);
    return envelope(created);
  }
  if (/^\/purchases\/[^/]+\/receive$/.test(path) && method === 'post') {
    const purchase = findById(purchases, path.split('/')[2]);
    if (!purchase) return notFound();
    if (purchase.status !== 'received') {
      purchase.items.forEach(item => {
        const product = findById(products, item.productId);
        if (!product) return;
        const previous = product.stockQuantity;
        product.stockQuantity += item.quantity;
        product.updatedAt = new Date().toISOString();
        movements.unshift({
          id: nextId('mov'),
          productId: product.id,
          type: 'purchase',
          direction: 'in',
          quantity: item.quantity,
          previousQuantity: previous,
          newQuantity: product.stockQuantity,
          note: purchase.purchaseNumber,
          createdAt: new Date().toISOString(),
        });
      });
      purchase.status = 'received';
    }
    return envelope(purchase);
  }
  if (path.startsWith('/purchases/')) {
    const purchase = findById(purchases, path.split('/')[2]);
    if (!purchase) return notFound();
    if (method === 'delete') {
      purchases.splice(purchases.indexOf(purchase), 1);
      return envelope({ id: purchase.id });
    }
    return envelope(purchase);
  }

  if (path === '/transactions') {
    return pageOf(filterLedger(params), params);
  }

  if (path === '/inventory/movements') {
    const productId = params.productId ? String(params.productId) : '';
    return envelope(movements.filter(item => !productId || item.productId === productId));
  }
  if (path === '/inventory/adjust' && method === 'post') {
    const product = findById(products, String(body.productId || ''));
    if (!product) return notFound();
    const quantity = Number(body.quantity) || 0;
    const previous = product.stockQuantity;
    product.stockQuantity =
      body.direction === 'out'
        ? Math.max(0, product.stockQuantity - quantity)
        : product.stockQuantity + quantity;
    product.updatedAt = new Date().toISOString();
    const movement: StockMovement = {
      id: nextId('mov'),
      productId: product.id,
      type: 'adjustment',
      direction: body.direction === 'out' ? 'out' : 'in',
      quantity,
      previousQuantity: previous,
      newQuantity: product.stockQuantity,
      note: body.note ? String(body.note) : undefined,
      createdAt: new Date().toISOString(),
    };
    movements.unshift(movement);
    return envelope(movement);
  }

  if (path === '/notifications' && method === 'get') {
    const unread = params.unread === true || params.unread === 'true';
    const items = notifications.filter(item => !unread || !item.read);
    return pageOf(items, params);
  }
  if (path === '/notifications/read-all') {
    notifications.forEach(item => {
      item.read = true;
    });
    return envelope({ updated: notifications.length });
  }
  if (/^\/notifications\/[^/]+\/read$/.test(path)) {
    const notification = findById(notifications, path.split('/')[2]);
    if (notification) notification.read = true;
    return envelope(notification || { id: path.split('/')[2] });
  }

  if (path === '/users' && method === 'get') {
    return envelope(users);
  }
  if (path === '/users' && method === 'post') {
    const created: User = {
      id: nextId('user'),
      name: String(body.name || 'Teammate'),
      email: String(body.email || ''),
      phone: body.phone ? String(body.phone) : undefined,
      company: business.name,
      role: body.role ? String(body.role) : 'staff',
      createdAt: new Date().toISOString(),
    };
    users.push(created);
    return envelope(created);
  }
  if (path.startsWith('/users/')) {
    const user = findById(users, path.split('/')[2]);
    return envelope(user || null);
  }

  if (path === '/businesses/current' && method === 'get') {
    return envelope(business);
  }
  if (path === '/businesses/current' && method === 'put') {
    Object.assign(business, body);
    return envelope(business);
  }

  if (path === '/reports/sales') {
    return envelope({ totals: { count: sales.length, amount: summary().salesAmount } });
  }
  if (path === '/reports/purchases') {
    return envelope({ totals: { count: purchases.length, amount: summary().purchasesAmount } });
  }
  if (path === '/reports/inventory') {
    return envelope({
      valuation: {
        skuCount: products.length,
        units: products.reduce((sum, item) => sum + item.stockQuantity, 0),
        costValue: products.reduce((sum, item) => sum + item.costPrice * item.stockQuantity, 0),
        retailValue: products.reduce((sum, item) => sum + item.price * item.stockQuantity, 0),
      },
    });
  }

  if (path === '/settings' && method === 'get') {
    return envelope(settings);
  }
  if (path === '/settings' && method === 'put') {
    Object.assign(settings, body);
    return envelope(settings);
  }

  return envelope(method === 'get' ? [] : {});
};

export const previewAdapter = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  const method = (config.method || 'get').toLowerCase();
  const path = normalizePath(config.url, config.baseURL);
  const params = (config.params || {}) as Record<string, unknown>;
  const body = readBody(config.data);
  return {
    data: dispatchPreview(method, path, params, body),
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
};
