import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Activity, AppNotification } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OtpVerification: { email: string };
  ResetPassword: { email: string; otp: string };
};

export type InventoryStackParamList = {
  ProductList: undefined;
  ProductDetails: { productId: string };
  AddProduct: undefined;
  EditProduct: { productId: string };
  Categories: undefined;
};

export type SalesStackParamList = {
  SalesList: undefined;
  SaleDetails: { saleId: string };
  CreateSale: undefined;
  InvoicePreview: { saleId: string };
  CustomerSelect: { returnTo: 'CreateSale' };
};

export type PurchaseStackParamList = {
  PurchaseList: undefined;
  PurchaseDetails: { purchaseId: string };
  CreatePurchase: undefined;
  SupplierSelect: { returnTo: 'CreatePurchase' };
};

export type ProfileStackParamList = {
  ProfileHome: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  Settings: undefined;
  ThemeSettings: undefined;
  LanguageSettings: undefined;
  AccountSettings: undefined;
  NotificationSettings: undefined;
  AboutSupport: undefined;
  CustomerList: undefined;
  CustomerDetails: { customerId: string };
  AddCustomer: undefined;
  EditCustomer: { customerId: string };
  SupplierList: undefined;
  SupplierDetails: { supplierId: string };
  AddSupplier: undefined;
  EditSupplier: { supplierId: string };
  PrivacyPolicy: undefined;
  AboutApp: undefined;
};

export type DashboardStackParamList = {
  DashboardHome: undefined;
  Activity: undefined;
  Transactions: undefined;
};

export type MainTabParamList = {
  Dashboard: NavigatorScreenParams<DashboardStackParamList>;
  Inventory: NavigatorScreenParams<InventoryStackParamList>;
  Sales: NavigatorScreenParams<SalesStackParamList>;
  Purchases: NavigatorScreenParams<PurchaseStackParamList>;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

export type MainShellParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Notifications: undefined;
  NotificationDetails: { notification: AppNotification };
  ActivityDetails: { activity: Activity };
  SaleDetails: { saleId: string };
  PurchaseDetails: { purchaseId: string };
};

export type DrawerParamList = {
  MainTabs: NavigatorScreenParams<MainShellParamList>;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<DrawerParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
