export type RenderQualityTier = 'high' | 'balanced' | 'minimal';
export type QualitySetting = 'auto' | RenderQualityTier;
export type LightingMood =
    | 'gallery_quartz'
    | 'obsidian_monolith'
    | 'dramatic_chiaroscuro';
export type ReducedMotionMode =
    | 'respect_system'
    | 'force_static'
    | 'force_minimal_3d';

export interface LivingArchitectureConfig {
    enabled: boolean;
    quality: QualitySetting;
    scrubInertia: number;
    fragmentDensity: number;
    parallaxStrength: number;
    lightingMood: LightingMood;
    ambientFloat: boolean;
    mobileFallback: boolean;
    reducedMotionMode: ReducedMotionMode;
}

export const DEFAULT_LIVING_ARCHITECTURE_CONFIG: LivingArchitectureConfig = {
    enabled: true,
    quality: 'auto',
    scrubInertia: 0.85,
    fragmentDensity: 1.0,
    parallaxStrength: 0.42,
    lightingMood: 'gallery_quartz',
    ambientFloat: true,
    mobileFallback: true,
    reducedMotionMode: 'respect_system',
};

function parseBool(value: unknown, fallback: boolean): boolean {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (['1', 'true', 'yes', 'on'].includes(normalized)) return true;
        if (['0', 'false', 'no', 'off'].includes(normalized)) return false;
    }
    if (typeof value === 'number') return value !== 0;
    return fallback;
}

function parseNumber(
    value: unknown,
    fallback: number,
    min: number,
    max: number,
): number {
    const num = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
}

export function resolveLivingArchitectureConfig(
    settings?: Record<string, any> | null,
): LivingArchitectureConfig {
    if (!settings) {
        return { ...DEFAULT_LIVING_ARCHITECTURE_CONFIG };
    }

    const rawQuality = String(settings.anim_quality ?? 'auto').toLowerCase();
    const quality: QualitySetting =
        rawQuality === 'high' ||
        rawQuality === 'balanced' ||
        rawQuality === 'minimal' ||
        rawQuality === 'auto'
            ? rawQuality
            : 'auto';

    const rawMood = String(
        settings.anim_lighting_mood ?? 'gallery_quartz',
    ).toLowerCase();
    const lightingMood: LightingMood =
        rawMood === 'gallery_quartz' ||
        rawMood === 'obsidian_monolith' ||
        rawMood === 'dramatic_chiaroscuro'
            ? rawMood
            : 'gallery_quartz';

    const rawReducedMotionMode = String(
        settings.anim_reduced_motion_mode ?? 'respect_system',
    ).toLowerCase();
    const reducedMotionMode: ReducedMotionMode =
        rawReducedMotionMode === 'respect_system' ||
        rawReducedMotionMode === 'force_static' ||
        rawReducedMotionMode === 'force_minimal_3d'
            ? rawReducedMotionMode
            : 'respect_system';

    return {
        enabled: parseBool(
            settings.anim_enabled,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.enabled,
        ),
        quality,
        scrubInertia: parseNumber(
            settings.anim_scrub_inertia,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.scrubInertia,
            0.2,
            2.0,
        ),
        fragmentDensity: parseNumber(
            settings.anim_fragment_density,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.fragmentDensity,
            0.35,
            1.0,
        ),
        parallaxStrength: parseNumber(
            settings.anim_parallax_strength,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.parallaxStrength,
            0.0,
            1.0,
        ),
        lightingMood,
        ambientFloat: parseBool(
            settings.anim_ambient_float,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.ambientFloat,
        ),
        mobileFallback: parseBool(
            settings.anim_mobile_fallback,
            DEFAULT_LIVING_ARCHITECTURE_CONFIG.mobileFallback,
        ),
        reducedMotionMode,
    };
}

export function detectEffectiveQuality(
    setting: QualitySetting,
    viewportWidth: number,
    hardwareConcurrency: number,
    reducedMotion: boolean,
): RenderQualityTier {
    if (setting !== 'auto') {
        return reducedMotion && setting === 'high' ? 'balanced' : setting;
    }

    if (reducedMotion || viewportWidth < 640 || hardwareConcurrency <= 2) {
        return 'minimal';
    }
    if (viewportWidth < 1100 || hardwareConcurrency <= 4) {
        return 'balanced';
    }
    return 'high';
}
