import React, { useState, useCallback } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Text, Menu, Button, Divider } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCachedFocusLoad } from '@/hooks/useCachedFocusLoad';
import { CustomButton, CustomInput, FormScrollView } from '@/components/common';
import { useAppDispatch } from '@/redux/hooks';
import { markAppDataStale } from '@/redux/slices/dataSyncSlice';
import { saleService } from '@/services/saleService';
import { getErrorMessage } from '@/services/api';
import { productService } from '@/services/productService';
import { customerService } from '@/services/customerService';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useLocalization } from '@/hooks/useLocalization';
import { formatCurrency } from '@/utils/formatters';
import type { Customer, Product, SaleItem } from '@/types';
import type { SalesStackParamList } from '@/types/navigation';
import { PAYMENT_STATUS_KEYS } from '@/localization';
import { spacing } from '@/theme';
import { validatePositiveNumber } from '@/utils/validators';

type Props = NativeStackScreenProps<SalesStackParamList, 'CreateSale'>;

export const CreateSaleScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const { t } = useLocalization();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending' | 'partial'>('pending');
  const [loading, setLoading] = useState(false);
  const [customerMenu, setCustomerMenu] = useState(false);
  const [productMenu, setProductMenu] = useState(false);
  const [discountError, setDiscountError] = useState<string | undefined>();
  const [taxError, setTaxError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);

  const loadLookups = useCallback(() => {
    setFormError(null);
    Promise.all([customerService.getAll(), productService.getAll()])
      .then(([nextCustomers, nextProducts]) => {
        setCustomers(nextCustomers);
        setProducts(nextProducts);
      })
      .catch(err => {
        setFormError(getErrorMessage(err));
      });
  }, []);

  useCachedFocusLoad(loadLookups);

  const addProduct = (product: Product) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price } : i);
      }
      return [...prev, { productId: product.id, productName: product.name, quantity: 1, price: product.price, discount: 0, tax: 0, total: product.price }];
    });
    setProductMenu(false);
  };

  const changeQty = (productId: string, delta: number) => {
    setItems(prev =>
      prev
        .map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta, total: (item.quantity + delta) * item.price }
            : item,
        )
        .filter(item => item.quantity > 0),
    );
  };

  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const totalDiscount = parseFloat(discount) || 0;
  const totalTax = parseFloat(tax) || 0;
  const totalAmount = subtotal - totalDiscount + totalTax;

  const handleSubmit = async () => {
    if (loading) return;
    setFormError(null);
    const discountValidation = validatePositiveNumber(discount, 'Discount', true);
    const taxValidation = validatePositiveNumber(tax, 'Tax', true);
    setDiscountError(discountValidation === true ? undefined : discountValidation);
    setTaxError(taxValidation === true ? undefined : taxValidation);

    if (!selectedCustomer) {
      setFormError(t('sale.pleaseCustomer'));
      return;
    }
    if (items.length === 0) {
      setFormError(t('sale.pleaseProduct'));
      return;
    }
    if (discountValidation !== true || taxValidation !== true) return;
    if (totalAmount < 0) {
      setFormError(t('sale.totalNegative'));
      return;
    }

    setLoading(true);
    try {
      await saleService.create({
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        items,
        subtotal,
        discount: totalDiscount,
        tax: totalTax,
        totalAmount,
        paymentStatus,
      });
      dispatch(markAppDataStale());
      navigation.goBack();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {formError && (
        <Text style={{ color: colors.error, marginBottom: spacing.sm }}>{formError}</Text>
      )}

      <Menu visible={customerMenu} onDismiss={() => setCustomerMenu(false)} anchor={
        <Button mode="outlined" onPress={() => setCustomerMenu(true)} icon="account" style={styles.menuBtn}>
          {selectedCustomer ? selectedCustomer.name : t('sale.selectCustomer')}
        </Button>
      }>
        {customers.map(c => (
          <Menu.Item key={c.id} onPress={() => { setSelectedCustomer(c); setCustomerMenu(false); }} title={c.name} />
        ))}
      </Menu>

      <Menu visible={productMenu} onDismiss={() => setProductMenu(false)} anchor={
        <Button mode="outlined" onPress={() => setProductMenu(true)} icon="plus" style={styles.menuBtn}>{t('sale.addProduct')}</Button>
      }>
        {products.map(p => (
          <Menu.Item key={p.id} onPress={() => addProduct(p)} title={`${p.name} - ${formatCurrency(p.price)}`} />
        ))}
      </Menu>

      {items.map((item, index) => (
        <View key={item.productId} style={[styles.itemCard, { backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.text, fontWeight: '600' }}>{item.productName}</Text>
          <Text style={{ color: colors.textSecondary }}>{formatCurrency(item.price)} · {formatCurrency(item.total)}</Text>
          <View style={styles.qtyRow}>
            <CustomButton title="−" compact onPress={() => changeQty(item.productId, -1)} />
            <Text style={{ color: colors.text, fontWeight: '700', minWidth: 24, textAlign: 'center' }}>{item.quantity}</Text>
            <CustomButton title="+" compact onPress={() => changeQty(item.productId, 1)} />
          </View>
        </View>
      ))}

      <CustomInput label={t('common.discount')} value={discount} onChangeText={setDiscount} keyboardType="numeric" error={discountError} />
      <CustomInput label={t('common.tax')} value={tax} onChangeText={setTax} keyboardType="numeric" error={taxError} />

      <View style={styles.paymentRow}>
        {(['paid', 'pending', 'partial'] as const).map(status => (
          <TouchableOpacity
            key={status}
            onPress={() => setPaymentStatus(status)}
            style={[
              styles.paymentChip,
              {
                backgroundColor:
                  paymentStatus === status ? colors.primary : colors.surfaceVariant,
              },
            ]}>
            <Text style={{ color: paymentStatus === status ? colors.onPrimary : colors.text }}>
              {t(PAYMENT_STATUS_KEYS[status])}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Divider style={{ marginVertical: spacing.md }} />
      <View style={styles.totalRow}><Text variant="titleMedium" style={{ color: colors.text }}>{t('common.total')}</Text><Text variant="titleLarge" style={{ color: colors.primary, fontWeight: '700' }}>{formatCurrency(totalAmount)}</Text></View>

      <CustomButton title={t('sale.create')} onPress={handleSubmit} loading={loading} fullWidth disabled={!selectedCustomer || items.length === 0} style={{ marginTop: spacing.lg }} />
    </FormScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  menuBtn: { marginBottom: spacing.md },
  itemCard: { padding: spacing.md, borderRadius: 8, marginBottom: spacing.sm },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  paymentRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  paymentChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 20 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
