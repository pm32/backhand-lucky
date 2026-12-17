import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Snapshot of the delivery address at the time of order placement.
 */
export interface IShippingAddressSnapshot {
  recipientName: string;
  mobileNumber: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

/**
 * Customer billing & optional GSTIN details for invoice generation.
 */
export interface IBillingDetails {
  billingName: string;
  email: string;
  mobileNumber: string;
  billingAddress: string;
  gstin?: string;
}

/**
 * Line item snapshot inside an Order.
 */
export interface IOrderItem {
  productId: Types.ObjectId;
  title: string;
  sku: string;
  image?: string;
  variant?: string;
  quantity: number;
  unitMrp: number;
  discountPercent: number;
  unitSellingPrice: number;
  taxRate: number;
  lineTaxAmount: number;
  lineTotal: number;
}

/**
 * Itemized UK VAT & discount bill summary (GBP).
 */
export interface IBillSummary {
  itemsMrpTotal: number;
  productDiscountTotal: number;
  couponCode?: string;
  couponDiscount: number;
  netAmount: number;
  vatAmount: number;
  shippingFee: number;
  grandTotal: number;
}

/**
 * Payment gateway & verification metadata.
 */
export interface IPaymentInfo {
  gateway: 'stripe' | 'cod';
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  currency: 'gbp';
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  paidAt?: Date;
}

/**
 * Order fulfillment lifecycle status.
 */
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'handcrafting'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

/**
 * Order & Tax Invoice document interface.
 */
export interface IOrder extends Document {
  _id: Types.ObjectId;
  orderNumber: string;
  invoiceNumber: string;
  userId: Types.ObjectId;
  shippingAddress: IShippingAddressSnapshot;
  billingDetails: IBillingDetails;
  items: IOrderItem[];
  billSummary: IBillSummary;
  payment: IPaymentInfo;
  orderStatus: OrderStatus;
  invoiceSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shippingAddress: {
      recipientName: { type: String, required: true },
      mobileNumber: { type: String, required: true },
      street: { type: String, required: true },
      landmark: { type: String },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    billingDetails: {
      billingName: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      mobileNumber: { type: String, required: true },
      billingAddress: { type: String, required: true },
      gstin: { type: String, uppercase: true },
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        title: { type: String, required: true },
        sku: { type: String, required: true },
        image: { type: String },
        variant: { type: String },
        quantity: { type: Number, required: true, min: 1 },
        unitMrp: { type: Number, required: true },
        discountPercent: { type: Number, required: true },
        unitSellingPrice: { type: Number, required: true },
        taxRate: { type: Number, required: true },
        lineTaxAmount: { type: Number, required: true },
        lineTotal: { type: Number, required: true },
      },
    ],
    billSummary: {
      itemsMrpTotal: { type: Number, required: true },
      productDiscountTotal: { type: Number, required: true },
      couponCode: { type: String },
      couponDiscount: { type: Number, default: 0 },
      netAmount: { type: Number, required: true },
      vatAmount: { type: Number, default: 0 },
      shippingFee: { type: Number, default: 0 },
      grandTotal: { type: Number, required: true },
    },
    payment: {
      gateway: { type: String, enum: ['stripe', 'cod'], default: 'stripe' },
      stripeSessionId: { type: String, index: true },
      stripePaymentIntentId: { type: String },
      currency: { type: String, enum: ['gbp'], default: 'gbp' },
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending',
      },
      paidAt: { type: Date },
    },
    orderStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'handcrafting', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
      index: true,
    },
    invoiceSentAt: { type: Date },
  },
  { timestamps: true }
);

export const OrderModel = mongoose.model<IOrder>('Order', orderSchema);
