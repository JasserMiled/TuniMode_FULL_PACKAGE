# Codebase Refactor Report

## Summary of what was changed
- Consolidated browser storage access into a shared helper to reduce duplicated JSON parsing/guard logic.
- Simplified cart synchronization logic and removed unused state.
- Removed debug logging and cleaned up formatting for consistency in core contexts, services, and components.
- Tidied normalization helpers for readability without altering output behavior.

## Architectural improvements made
- Introduced a reusable storage utility (`src/utils/storage.ts`) to standardize local/session storage reads/writes and centralize SSR safety checks.
- Streamlined cart context data flow to rely on a single optimistic update path followed by backend sync.

## Hooks and data-layer changes
- Cart context no longer tracks an unused per-variant updating flag while preserving optimistic updates and sync behavior.
- Auth/profile fetch logic now avoids debug output and returns normalized data consistently.

## Files added / modified / removed
- **Added**: `src/utils/storage.ts`
- **Modified**:
  - `src/utils/cartSummaryStorage.ts`
  - `src/context/CartContext.tsx`
  - `src/context/AuthContext.tsx`
  - `src/services/authClient.ts`
  - `src/services/normalizers.ts`
  - `src/components/VendorCard.tsx`
- **Removed**: None

## Tradeoffs or known limitations
- Storage helper centralizes JSON handling but does not perform schema validation beyond basic structural checks in call sites.
- Cart context still depends on backend availability for final source-of-truth updates; behavior remains unchanged.
