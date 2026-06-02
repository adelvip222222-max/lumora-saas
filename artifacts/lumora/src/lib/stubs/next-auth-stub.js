// Browser stub for next-auth (server package) — used for type-only imports
export default function NextAuth() {
  return {
    auth: () => Promise.resolve(null),
    handlers: {},
    signIn: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
  };
}

export const auth = () => Promise.resolve(null);
export const handlers = {};
