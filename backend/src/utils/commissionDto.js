const toNumber = (value) => (value === null || value === undefined ? 0 : Number(value));

const formatCommissionRow = (row) => ({
  sellerUserId: Number(row.seller_user_id),
  commissionMonth: row.commission_month,
  totalSales: toNumber(row.total_sales),
  totalOrders: Number(row.total_orders) || 0,
  sellerProtectionTotal: toNumber(row.seller_protection_total),
  platformFeeTotal: toNumber(row.platform_fee_total),
  totalCommission: toNumber(row.total_commission),
  isPaid: Boolean(row.is_paid),
  paidAt: row.paid_at,
  status: row.status,
  sellerName: row.seller_name ?? null,
  sellerEmail: row.seller_email ?? null,
  shopName: row.shop_name ?? null,
});

const formatCommissionSummary = (row) => ({
  totalCommission: toNumber(row.total_commission),
  thisMonthCommission: toNumber(row.this_month_commission),
  unpaidCommission: toNumber(row.unpaid_commission),
  lastPaymentDate: row.last_payment_date ?? null,
});

const formatSellerSummary = (row) => ({
  totalCommission: toNumber(row.total_commission),
  unpaidCommission: toNumber(row.unpaid_commission),
  lastPaymentDate: row.last_payment_date ?? null,
});

module.exports = {
  formatCommissionRow,
  formatCommissionSummary,
  formatSellerSummary,
};
