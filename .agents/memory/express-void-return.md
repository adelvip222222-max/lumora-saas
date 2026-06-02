---
name: Express route TypeScript void return pattern
description: How to avoid TS7030 (not all paths return) and TS2322 (Response not assignable to void) in Express handlers
---

**Rule:** Use `return void res.json(...)` instead of `return res.json(...)` in Express route handlers.

**Why:** `res.json()` returns `Response`. TypeScript complains when the handler function signature expects `void` but gets `Response`, or when adding `Promise<void>` return type conflicts with early returns.

**How to apply:** In all Express route files, replace `return res.status(...).json(...)` with `return void res.status(...).json(...)`.
