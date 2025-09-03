import { Input } from '@/components/user/cart/Input';
import { CheckAvailabilitySchema } from '@/libs/schemas/common';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';

export type CheckAvailabilityField = z.infer<typeof CheckAvailabilitySchema>;

export default function ApplyCoupon({
  discountOnCoupon,
  onCouponApply,
  promoCode,
}: {
  discountOnCoupon: number;
  onCouponApply: (value: string) => void;
  promoCode: string;
}) {
  const [promo, setPromo] = useState('');

  useEffect(() => {
    
    if (promoCode !== promo) {
        setPromo(promoCode);
    }
  }, [promoCode]);

 
  const RNButton: React.FC<
    {
      children: React.ReactNode;
      onPress: () => void;
      disabled?: boolean;
      style?: object;
      textStyle?: object;
    }
  > = ({ children, onPress, disabled, style, textStyle }) => (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.buttonBase, disabled && styles.buttonDisabled, style]}
    >
      <Text style={[styles.buttonText, textStyle]}>{children}</Text>
    </TouchableOpacity>
  );

  if (!discountOnCoupon) {
    return (
      <View style={styles.inputRow}>
        <Input
          placeholder="Enter promo code"
          style={styles.promoInput}
          onChangeText={(val: string) => {
            setPromo(val.toUpperCase());
          }}
          value={promo}
          autoCapitalize="characters" 
        />
        <RNButton
          onPress={() => onCouponApply(promo)}
          disabled={!promo.length}
          style={styles.applyButton}
        >
          Apply
        </RNButton>
      </View>
    );
  } else {
    return (
      <View style={styles.appliedCouponSection}>
        <View style={styles.appliedCouponCard}>
          <View style={styles.appliedCouponRow}>
            <Text style={styles.appliedCouponText}>{promo} promocode applied !</Text>
            <RNButton
              onPress={() => {
                setPromo(''); 
                onCouponApply(''); 
              }}
              style={styles.removeButton}
              textStyle={styles.removeButtonText}
            >
              Remove
            </RNButton>
          </View>
        </View>
        <View style={styles.discountMessageCard}>
          <Text style={styles.discountMessageText}>
            Hooray! You have a discount of ₹{discountOnCoupon.toFixed(2)}
          </Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  promoInput: {
    flex: 1, // Takes available space
  },
  buttonBase: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  applyButton: {
    backgroundColor: '#000', // Black button
  },
  appliedCouponSection: {
    marginBottom: 20,
  },
  appliedCouponCard: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  appliedCouponRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appliedCouponText: {
    color: '#333',
    fontSize: 16,
  },
  removeButton: {
    backgroundColor: '#DC2626', // Red for destructive action
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  removeButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  discountMessageCard: {
    backgroundColor: '#F0FFF0', // Light green background
    borderColor: '#A7F3D0', // Green border
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
  },
  discountMessageText: {
    color: '#047857', // Darker green text
    fontWeight: 'bold',
    fontSize: 15,
  },
});