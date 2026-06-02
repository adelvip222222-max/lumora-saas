// Browser stub for cloudinary — server-only package
const v2 = {
  config: () => {},
  uploader: {
    upload: async () => ({ public_id: null, secure_url: null }),
    destroy: async () => ({ result: "ok" }),
  },
  url: (publicId) => publicId,
};
export { v2 };
export default { v2 };
