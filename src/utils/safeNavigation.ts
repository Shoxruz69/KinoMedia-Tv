// src/utils/safeNavigation.ts — Prevents Duplicate Route Stacking (Fixes 2x-3x Back Button Bug!)
let lastNavTime = 0;
let lastNavSignature = '';

/**
 * Returns true if navigation can proceed, false if blocked by cooldown/debounce guard
 */
export function canNavigate(signature: string, cooldownMs = 500): boolean {
  const now = Date.now();
  if (signature === lastNavSignature && now - lastNavTime < cooldownMs) {
    return false;
  }
  lastNavTime = now;
  lastNavSignature = signature;
  return true;
}

/**
 * Resets navigation lock (useful on successful unmount or safe back)
 */
export function resetNavLock(): void {
  lastNavSignature = '';
  lastNavTime = 0;
}

export interface RouterLike {
  push: (route: any) => void;
  replace: (route: any) => void;
  back: () => void;
  canGoBack?: () => boolean;
}

/**
 * Safely push a route without allowing duplicate stacked screens
 */
export function safeNavigate(
  router: RouterLike,
  route: string | { pathname: string; params?: Record<string, any> },
  signature?: string,
  cooldownMs = 500
): boolean {
  const sig =
    signature ||
    (typeof route === 'string'
      ? route
      : `${route.pathname}:${JSON.stringify(route.params || {})}`);

  if (!canNavigate(sig, cooldownMs)) {
    return false;
  }

  router.push(route);
  return true;
}

/**
 * Safely navigate back without allowing rapid double-tap popping multiple screens
 */
export function safeBack(
  router: RouterLike,
  fallback = '/(tabs)',
  cooldownMs = 350
): boolean {
  if (!canNavigate('action:back', cooldownMs)) {
    return false;
  }
  if (router.canGoBack && router.canGoBack()) {
    router.back();
  } else {
    router.replace(fallback as any);
  }
  return true;
}
