import { deliveryRpc } from './account.jsx';

const receiptPrefix = userId => `c1-delivery-pending:${userId}:`;

export function pendingDeliveryReceipts(userId) {
  try {
    const prefix = receiptPrefix(userId);
    return Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => JSON.parse(localStorage.getItem(key)));
  } catch {
    return [];
  }
}

export async function saveDeliveryReceipt(payload) {
  const key = receiptPrefix(payload.p_user) + payload.p_trip;
  let queued = false;
  try {
    localStorage.setItem(key, JSON.stringify(payload));
    queued = true;
  } catch {
    // Saving online can still succeed when storage is unavailable.
  }
  try {
    await deliveryRpc('finish', payload);
  } catch (error) {
    return { saved: false, queued, migrationMissing: ['PGRST202', '42883'].includes(error?.code) };
  }
  if (queued) {
    try { localStorage.removeItem(key); } catch { /* Replaying this receipt is idempotent. */ }
  }
  return { saved: true };
}
