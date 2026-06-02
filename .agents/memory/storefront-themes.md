---
name: Storefront theme system
description: Multi-theme storefront for tenants to choose from, built as part of the Lumora migration.
---

## Theme files
- `src/components/storefront/themes/ModernTheme.tsx` — sky-blue, white, card grid, rounded
- `src/components/storefront/themes/ElegantTheme.tsx` — dark bg, gold #c9a84c accents, luxury
- `src/components/storefront/themes/BoldTheme.tsx` — dark gray-950, purple/amber, hot deals
- `src/components/storefront/themes/ClassicTheme.tsx` — amber/brown, Arabic-traditional, full footer

## Picker & router
- `src/components/storefront/ThemePicker.tsx` — shown in store Settings > Appearance tab; saves to localStorage key `store_theme_<storeSlug>`
- `src/components/storefront/StoreHomeFront.tsx` — reads localStorage on mount, renders correct theme

## Integration
- ThemePicker imported in `src/components/admin/settings-tabs.tsx` appearance section
- StoreFrontRouter → StoreHomeFront → active theme component
- Theme preference: localStorage for now (no DB write from client); store can also set `settings.storeTemplate` server-side

**Why:** Tenant needs visible differentiation for their storefronts. 4 themes covers luxury, modern, energetic, and traditional Arabic personas.
