export const orderNumber = (id: string) => id.slice(-8).toUpperCase();
export const usd = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,180}\.[^\s@.]{2,}$/;
