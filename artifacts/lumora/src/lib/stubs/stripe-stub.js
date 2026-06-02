// Browser stub for stripe — server-only package
const Stripe = function() {
  return {
    checkout: { sessions: { create: async () => ({ url: null, id: null }) } },
    customers: { create: async () => ({ id: null }) },
    subscriptions: { list: async () => ({ data: [] }) },
    webhooks: { constructEvent: () => ({}) },
  };
};
Stripe.prototype = {};
export default Stripe;
