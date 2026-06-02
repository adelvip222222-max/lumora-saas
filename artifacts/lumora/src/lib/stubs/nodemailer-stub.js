// Browser stub for nodemailer — server-only package
const createTransport = () => ({
  sendMail: async () => ({ messageId: null }),
  verify: async () => true,
});
export default { createTransport };
export { createTransport };
