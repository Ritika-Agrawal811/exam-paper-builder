/** A unique key for list items. Unlike crypto.randomUUID, it also works over plain HTTP. */
export const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
