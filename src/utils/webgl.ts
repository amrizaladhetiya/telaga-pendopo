export type QualityTier = 'high' | 'medium' | 'fallback';

export interface WebGLCapability {
  supported: boolean;
  tier: QualityTier;
  maxDpr: number;
  enableShadows: boolean;
  reason?: string;
}

export function detectWebGLCapability(forceFallbackFromQuery = false): WebGLCapability {
  if (forceFallbackFromQuery) {
    return {
      supported: false,
      tier: 'fallback',
      maxDpr: 1,
      enableShadows: false,
      reason: 'fallback-query',
    };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      supported: false,
      tier: 'fallback',
      maxDpr: 1,
      enableShadows: false,
      reason: 'ssr',
    };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      }) ||
      canvas.getContext('webgl', {
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });

    if (!gl) {
      return {
        supported: false,
        tier: 'fallback',
        maxDpr: 1,
        enableShadows: false,
        reason: 'no-webgl-context',
      };
    }

    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const memory = nav.deviceMemory ?? 4;
    const isSmallMobile = window.innerWidth <= 520;

    // Cleanly release temporary probe context
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    if (cores <= 2 || memory <= 2) {
      return {
        supported: true,
        tier: 'medium',
        maxDpr: 1.25,
        enableShadows: false,
      };
    }

    if (isSmallMobile) {
      return {
        supported: true,
        tier: 'medium',
        maxDpr: Math.min(window.devicePixelRatio || 1, 1.5),
        enableShadows: true,
      };
    }

    return {
      supported: true,
      tier: 'high',
      maxDpr: Math.min(window.devicePixelRatio || 1, 1.75),
      enableShadows: true,
    };
  } catch {
    return {
      supported: false,
      tier: 'fallback',
      maxDpr: 1,
      enableShadows: false,
      reason: 'probe-exception',
    };
  }
}
