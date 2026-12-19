const Settings = require('../models/Settings');
const Coupon = require('../models/Coupon');

/**
 * Get singleton store settings, creating defaults if missing.
 */
async function getStoreSettings() {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
}

/**
 * Validate a coupon code against subtotal (in paise) and current date.
 * Returns { valid, coupon, discountPaise, message }.
 */
async function validateCouponForSubtotal(code, subtotalPaise) {
  if (!code || !code.trim()) {
    return { valid: false, discountPaise: 0, message: 'Coupon code is required.' };
  }

  const normalized = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });

  if (!coupon || !coupon.isActive) {
    return { valid: false, discountPaise: 0, message: 'Coupon is invalid or inactive.' };
  }

  const now = new Date();
  if (now < coupon.startAt) {
    return { valid: false, discountPaise: 0, message: 'This coupon is not active yet.' };
  }
  if (now > coupon.expiresAt) {
    return { valid: false, discountPaise: 0, message: 'This coupon has expired.' };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discountPaise: 0, message: 'This coupon usage limit has been reached.' };
  }
  if (subtotalPaise < coupon.minCartValue) {
    const minRupees = (coupon.minCartValue / 100).toFixed(2);
    return {
      valid: false,
      discountPaise: 0,
      message: `Minimum order of ₹${minRupees} required for this coupon.`,
    };
  }

  let discountPaise = 0;
  if (coupon.discountType === 'percentage') {
    discountPaise = Math.round((subtotalPaise * coupon.discountValue) / 100);
  } else {
    discountPaise = Math.min(coupon.discountValue, subtotalPaise);
  }

  return {
    valid: true,
    coupon,
    discountPaise,
    message: 'Coupon applied successfully.',
  };
}

/**
 * Calculate cart/order totals in paise on the backend.
 * Never trusts totals sent by the browser.
 */
async function calculateTotals(items, couponCode = null) {
  const settings = await getStoreSettings();

  const subtotal = items.reduce((sum, item) => {
    const unitPrice = Number(item.price || item.productId?.price || 0);
    return sum + unitPrice * Number(item.quantity || 0);
  }, 0);

  let discount = 0;
  let appliedCoupon = null;
  let couponError = null;

  if (couponCode && couponCode.trim()) {
    const check = await validateCouponForSubtotal(couponCode, subtotal);
    if (check.valid) {
      discount = check.discountPaise;
      appliedCoupon = check.coupon;
    } else {
      couponError = check.message;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryCharge =
    subtotal === 0 || afterDiscount >= settings.freeShippingThreshold
      ? 0
      : settings.deliveryCharge;

  const total = afterDiscount + deliveryCharge;

  return {
    subtotal,
    discount,
    deliveryCharge,
    total,
    appliedCoupon,
    couponError,
    freeShippingThreshold: settings.freeShippingThreshold,
  };
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

module.exports = {
  getStoreSettings,
  validateCouponForSubtotal,
  calculateTotals,
  slugify,
};
