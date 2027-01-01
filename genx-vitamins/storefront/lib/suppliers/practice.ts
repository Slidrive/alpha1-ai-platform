import { SupplierError, type Supplier } from "./types";

/** Stands in for real suppliers on practice orders. A street address starting with "Fail" or "Busy" shows what problems look like. */
export const practice: Supplier = {
  ready: () => true,
  async send(ref, order) {
    const street = order.customer.address.line1;
    if (/^fail/i.test(street)) throw new SupplierError("The supplier couldn't deliver to this address.", false);
    if (/^busy/i.test(street)) throw new SupplierError("The supplier didn't answer.", true);
    return `PRACTICE-${ref}`;
  },
  check: async (id) => ({ shipped: true, carrier: "Practice carrier", tracking: `${id}-TRACK` }),
};
