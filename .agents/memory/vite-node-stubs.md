---
name: Vite Node.js stub strategy
description: How to make Node.js-only packages work safely in the Vite browser bundle for this migration project.
---

## Rule
Any Node.js-only package imported by server-side code (actions, models, lib) must be stubbed for browser via Vite aliases + vite-plugin-node-polyfills for globals.

## How to apply
1. Create stub file at `artifacts/lumora/src/lib/stubs/<pkg>-stub.js` that exports safe no-op versions.
2. Add alias in `artifacts/lumora/vite.config.ts` under `resolve.alias`: `"pkgname": path.resolve(..., "stubs/pkg-stub.js")`.
3. `vite-plugin-node-polyfills` installed in lumora — provides Buffer, global, process globals.
4. mongodb.ts patched with `if (typeof window !== 'undefined') return stub` guard.

## Current stubs
mongoose, stripe, nodemailer, bcryptjs, cloudinary, jsonwebtoken, dotenv

**Why:** The app imports server-side code (MongoDB models, auth functions) directly from client pages after migration. Stubbing prevents crash while keeping the import tree intact — stubs return empty/noop results gracefully.
