import { Card } from '@/components/user/cart/Card';
import { cartOrdersStateTypes, PriceData } from '@/libs/types/user-types';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ApplyCoupon from './ApplyCoupon';



const PaymentButton: React.FC<{ cartOrdersState: cartOrdersStateTypes }> = ({ cartOrdersState }) => (
  <TouchableOpacity style={styles.checkoutButton}>
    <Text style={styles.checkoutButtonText}>Proceed to Payment</Text>
  </TouchableOpacity>
);


export default function PriceCart({
  data,
  onCouponApply,
  promoCode,
  paymentBtn,
  cartOrdersState,
}: {
  data: PriceData;
  onCouponApply?: (value: string) => void;
  promoCode?: string;
  paymentBtn?: boolean;
  cartOrdersState?: cartOrdersStateTypes;
}) {
  return (
    <Card style={styles.card}>
      {onCouponApply && promoCode !== undefined ? (
        <ApplyCoupon
          discountOnCoupon={data.discountOnCoupon}
          onCouponApply={onCouponApply}
          promoCode={promoCode}
        />
      ) : null}

      <Text style={styles.summaryTitle}>Order Summary</Text>
      <View style={styles.summaryDetails}>
       
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total MRP</Text>
          <Text style={styles.summaryValue}>₹{data.mrp.toFixed(2)}</Text>
        </View>

        
        {data.discountOnMrp ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount on MRP</Text>
            <Text style={[styles.summaryValue, styles.greenText]}>
              -₹{data.discountOnMrp.toFixed(2)}
            </Text>
          </View>
        ) : null}

       
        {data.discountOnCoupon ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Coupon Discount</Text>
            <Text style={[styles.summaryValue, styles.greenText]}>
              -₹{data.discountOnCoupon.toFixed(2)}
            </Text>
          </View>
        ) : null}

      
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, styles.greenText, styles.boldText]}>
            Total Savings
          </Text>
          <Text style={[styles.summaryValue, styles.greenText, styles.boldText]}>
            ₹{data.totalSaving.toFixed(2)}
          </Text>
        </View>

        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>₹{data.subTotal.toFixed(2)}</Text>
        </View>

      
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Delivery Charges</Text>
          <Text style={styles.summaryValue}>
            ₹{data.deliveryCharges.toFixed(2)}
          </Text>
        </View>

     
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>₹{data.effectivePrice.toFixed(2)}</Text>
        </View>
      </View>

      {paymentBtn && cartOrdersState ? (
        <PaymentButton cartOrdersState={cartOrdersState} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 15,
    borderRadius: 10,
    padding: 15,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  summaryDetails: {
    gap: 12, 
    color: '#555',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#555',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  greenText: {
    color: '#22C55E', 
  },
  boldText: {
    fontWeight: 'bold',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 15,
    marginTop: 15,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
 
  checkoutButton: {
    backgroundColor: '#E40046', 
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});