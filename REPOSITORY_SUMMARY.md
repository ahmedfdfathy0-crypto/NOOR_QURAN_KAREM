# NOOR New Repository Summary

## Created: December 2026

## What Was Fixed

The original `noor-final-review.zip` archive had several problems reported:

1. **No `.git` folder** - Archive contained no git history, making version control impossible
2. **No APK/AAB built** - No release builds were generated
3. **No signature keys** - Android signing not configured
4. **Various feature limitations** - Limited cache, no full mushaf, etc.

## Repository Structure

```
noor-new/
├─ app/                    # Expo Router screens
│  ├─ (tabs)/             # Main tab navigator
│  ├─ _layout.tsx
│  ├─ oauth/              # OAuth callbacks
│  └─ dev/                # Development tools
├─ assets/                # All 21 image assets
├─ components/            # UI components
├─ lib/                   # Core logic
│  ├─ noor-storage.ts    # AsyncStorage layer
│  ├─ islamic-api.ts     # API integration
│  ├─ quran-readers.ts   # 5 readers with availability
│  └─ noor-theme.tsx     # Theme provider
├─ server/                # Backend server
├─ shared/                # Shared types/utils
├─ data/                  # Verified content
├─ drizzle/              # ORM schema/migrations
├─ config/                # babel, eslint, metro, tailwind
├─ tests/                 # vitest test files
├─ package.json           # pnpm-managed dependencies
├─ app.config.ts          # Expo config (preserved package ID)
└─ README.md, TODO.md