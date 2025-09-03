export interface PaymentResponseTypes {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface verifyPaymentTypes {
  orderId: string;
  paymentId: string;
  razorpaySignature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  handler: (response: PaymentResponseTypes) => void;
  prefill?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  theme?: {
    color: string;
  };
  modal?: {
    ondismiss: () => void;
  };
}

export interface RazorpayInstance {
  open: () => void;
  close?: () => void;
  on: (
    event: string,
    callback: (response: PaymentFailedResponse) => void
  ) => void;
}

export interface PaymentFailedResponse {
  error: {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
    metadata: {
      order_id: string;
      payment_id: string;
    };
  };
}
