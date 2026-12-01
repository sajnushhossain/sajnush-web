<?php

namespace App\Support;

class ExhibitionConfig
{
    public const SCENE_KEYS = [
        'awakening',
        'identity',
        'laboratory',
        'museum',
        'connection',
    ];

    public const REDUCED_MOTION_MODES = [
        'respect_system',
        'force_static',
        'force_minimal_3d',
    ];

    /**
     * Normalize persisted scene order, visibility, and reduced-motion mode from SiteSetting rows.
     *
     * @param  array<string, mixed>  $settings
     * @return array{scene_order: array<int, string>, scene_visibility: array<string, bool>, anim_reduced_motion_mode: string}
     */
    public static function fromSettings(array $settings): array
    {
        $order = self::SCENE_KEYS;
        if (! empty($settings['homepage_scene_order'])) {
            $decoded = is_array($settings['homepage_scene_order'])
                ? $settings['homepage_scene_order']
                : json_decode((string) $settings['homepage_scene_order'], true);

            if (is_array($decoded)) {
                $filtered = array_values(array_unique(array_filter(
                    $decoded,
                    fn ($key) => is_string($key) && in_array($key, self::SCENE_KEYS, true)
                )));
                foreach (self::SCENE_KEYS as $requiredKey) {
                    if (! in_array($requiredKey, $filtered, true)) {
                        $filtered[] = $requiredKey;
                    }
                }
                $order = $filtered;
            }
        }

        $visibility = array_fill_keys(self::SCENE_KEYS, true);
        if (! empty($settings['homepage_scene_visibility'])) {
            $decoded = is_array($settings['homepage_scene_visibility'])
                ? $settings['homepage_scene_visibility']
                : json_decode((string) $settings['homepage_scene_visibility'], true);

            if (is_array($decoded)) {
                foreach (self::SCENE_KEYS as $key) {
                    if (array_key_exists($key, $decoded)) {
                        $visibility[$key] = (bool) $decoded[$key];
                    }
                }
            }
        }

        // Guardrail: never allow all exhibition scenes to be hidden simultaneously
        if (! in_array(true, $visibility, true)) {
            $visibility['awakening'] = true;
        }

        $reducedMotionMode = (string) ($settings['anim_reduced_motion_mode'] ?? 'respect_system');
        if (! in_array($reducedMotionMode, self::REDUCED_MOTION_MODES, true)) {
            $reducedMotionMode = 'respect_system';
        }

        return [
            'scene_order' => $order,
            'scene_visibility' => $visibility,
            'anim_reduced_motion_mode' => $reducedMotionMode,
        ];
    }
}
