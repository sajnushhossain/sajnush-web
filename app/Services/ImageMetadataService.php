<?php

namespace App\Services;

use App\Rules\SafeUploadFile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageMetadataService
{
    public const STORAGE_DISK = 'public';

    public const ORIGINALS_DIR = 'media/originals';

    public const THUMBNAILS_DIR = 'media/thumbnails';

    public const OPTIMIZED_DIR = 'media/optimized';

    /**
     * Responsive derivative targets: [key => [directory, max_width, quality, min_source_width]].
     * Thumbnails and optimized display copies are always kept in dedicated directories
     * separate from unmodified original uploads.
     */
    protected const VARIANT_SPECS = [
        'thumbnail' => ['dir' => self::THUMBNAILS_DIR, 'max_width' => 400,  'quality' => 80, 'min_source_width' => 0],
        'medium' => ['dir' => self::OPTIMIZED_DIR,  'max_width' => 800,  'quality' => 84, 'min_source_width' => 0],
        'large' => ['dir' => self::OPTIMIZED_DIR,  'max_width' => 1600, 'quality' => 86, 'min_source_width' => 801],
    ];

    /**
     * Extract full technical metadata and color palette from an image file.
     *
     * @param  string  $absolutePath  Path to the image file on disk
     * @param  string|null  $originalFilename  Original filename if available
     * @return array<string, mixed>
     */
    public function extractMetadata(string $absolutePath, ?string $originalFilename = null): array
    {
        if (! file_exists($absolutePath) || ! is_readable($absolutePath)) {
            return [];
        }

        $fileSize = filesize($absolutePath);
        $imageInfo = @getimagesize($absolutePath);

        $width = $imageInfo !== false ? $imageInfo[0] : null;
        $height = $imageInfo !== false ? $imageInfo[1] : null;
        $detectedMime = $imageInfo !== false ? $imageInfo['mime'] : mime_content_type($absolutePath);
        $mimeType = is_string($detectedMime) && $detectedMime !== '' ? $detectedMime : 'application/octet-stream';

        // Aspect ratio & Orientation
        $aspectRatio = null;
        $orientation = null;
        if ($width && $height) {
            $aspectRatio = $this->calculateAspectRatio($width, $height);
            $orientation = $width > $height ? 'Landscape' : ($height > $width ? 'Portrait' : 'Square');
        }

        // EXIF photographic metadata extraction (relevant technical fields preserved separately in DB)
        $exifData = [];
        $camera = null;
        $cameraMake = null;
        $cameraModel = null;
        $lens = null;
        $focalLength = null;
        $focalLength35mm = null;
        $aperture = null;
        $shutterSpeed = null;
        $iso = null;
        $exposureBias = null;
        $meteringMode = null;
        $whiteBalance = null;
        $colorSpace = null;
        $flash = null;
        $capturedAt = null;
        $date = null;

        if (function_exists('exif_read_data') && in_array($mimeType, ['image/jpeg', 'image/tiff'])) {
            try {
                $rawExif = @exif_read_data($absolutePath, 'ANY_TAG', true);
                if (is_array($rawExif)) {
                    $exifData = $this->sanitizeExif($rawExif);

                    // Camera make & model
                    $make = $rawExif['IFD0']['Make'] ?? $rawExif['Make'] ?? null;
                    $model = $rawExif['IFD0']['Model'] ?? $rawExif['Model'] ?? null;
                    $cameraMake = is_string($make) ? trim($make) : null;
                    $cameraModel = is_string($model) ? trim($model) : null;

                    if ($cameraModel) {
                        if ($cameraMake && ! Str::contains($cameraModel, $cameraMake, true)) {
                            $camera = trim($cameraMake.' '.$cameraModel);
                        } else {
                            $camera = $cameraModel;
                        }
                    }

                    // Lens info
                    $rawLens = $rawExif['EXIF']['LensModel']
                        ?? $rawExif['EXIF']['UndefinedTag:0xA434']
                        ?? $rawExif['LensModel']
                        ?? null;
                    $lens = is_string($rawLens) ? trim($rawLens) : null;

                    // Focal length & 35mm equivalent
                    $rawFocal = $rawExif['EXIF']['FocalLength'] ?? $rawExif['FocalLength'] ?? null;
                    if ($rawFocal) {
                        $focalVal = $this->parseRational($rawFocal);
                        $focalLength = (fmod($focalVal, 1.0) == 0.0 ? (int) $focalVal : round($focalVal, 1)).'mm';
                    }

                    $rawFocal35 = $rawExif['EXIF']['FocalLengthIn35mmFilm'] ?? $rawExif['FocalLengthIn35mmFilm'] ?? null;
                    if ($rawFocal35 && is_numeric($rawFocal35) && (int) $rawFocal35 > 0) {
                        $focalLength35mm = (int) $rawFocal35.'mm';
                    }

                    // Aperture (FNumber)
                    $rawAperture = $rawExif['EXIF']['FNumber'] ?? $rawExif['FNumber'] ?? null;
                    if ($rawAperture) {
                        $fNum = $this->parseRational($rawAperture);
                        $aperture = 'f/'.round($fNum, 1);
                    }

                    // Shutter speed (ExposureTime)
                    $rawExposure = $rawExif['EXIF']['ExposureTime'] ?? $rawExif['ExposureTime'] ?? null;
                    if ($rawExposure) {
                        $shutterSpeed = $this->formatShutterSpeed($rawExposure);
                    }

                    // ISO
                    $rawIso = $rawExif['EXIF']['ISOSpeedRatings']
                        ?? $rawExif['EXIF']['PhotographicSensitivity']
                        ?? $rawExif['ISOSpeedRatings']
                        ?? null;
                    if ($rawIso) {
                        $iso = is_array($rawIso) ? (string) $rawIso[0] : (string) $rawIso;
                    }

                    // Exposure Bias (EV)
                    $rawBias = $rawExif['EXIF']['ExposureBiasValue'] ?? $rawExif['ExposureBiasValue'] ?? null;
                    if ($rawBias !== null) {
                        $biasVal = round($this->parseRational($rawBias), 1);
                        $exposureBias = $biasVal > 0 ? "+{$biasVal} EV" : "{$biasVal} EV";
                    }

                    // Metering Mode
                    $rawMetering = $rawExif['EXIF']['MeteringMode'] ?? $rawExif['MeteringMode'] ?? null;
                    if ($rawMetering !== null && is_numeric($rawMetering)) {
                        $meteringMode = match ((int) $rawMetering) {
                            1 => 'Average',
                            2 => 'Center-Weighted',
                            3 => 'Spot',
                            4 => 'Multi-Spot',
                            5 => 'Pattern',
                            6 => 'Partial',
                            default => null,
                        };
                    }

                    // White Balance
                    $rawWb = $rawExif['EXIF']['WhiteBalance'] ?? $rawExif['WhiteBalance'] ?? null;
                    if ($rawWb !== null && is_numeric($rawWb)) {
                        $whiteBalance = (int) $rawWb === 0 ? 'Auto' : 'Manual';
                    }

                    // Color Space
                    $rawCs = $rawExif['EXIF']['ColorSpace'] ?? $rawExif['ColorSpace'] ?? null;
                    if ($rawCs !== null && is_numeric($rawCs)) {
                        $colorSpace = (int) $rawCs === 1 ? 'sRGB' : ((int) $rawCs === 65535 ? 'Uncalibrated' : null);
                    }

                    // Flash
                    $rawFlash = $rawExif['EXIF']['Flash'] ?? $rawExif['Flash'] ?? null;
                    if ($rawFlash !== null && is_numeric($rawFlash)) {
                        $flash = (((int) $rawFlash) & 1) === 1 ? 'Fired' : 'Did not fire';
                    }

                    // Date / Capture timestamp
                    $rawDate = $rawExif['EXIF']['DateTimeOriginal'] ?? $rawExif['DateTimeOriginal'] ?? null;
                    if (is_string($rawDate) && strlen($rawDate) >= 4) {
                        $date = substr($rawDate, 0, 4); // Year e.g. 2024
                        if (preg_match('/^(\d{4}):(\d{2}):(\d{2})\s+(\d{2}:\d{2}:\d{2})/', trim($rawDate), $m)) {
                            $capturedAt = "{$m[1]}-{$m[2]}-{$m[3]} {$m[4]}";
                        }
                    }
                }
            } catch (\Throwable $e) {
                // Ignore corrupt EXIF
            }
        }

        // Dominant color palette extraction via GD
        $colorPalette = $this->extractColorPalette($absolutePath, $mimeType);

        return [
            'width' => $width,
            'height' => $height,
            'aspect_ratio' => $aspectRatio,
            'orientation' => $orientation,
            'file_size' => $fileSize,
            'mime_type' => $mimeType,
            'original_filename' => self::sanitizeFilename($originalFilename ?? basename($absolutePath)),
            'camera' => $camera,
            'camera_make' => $cameraMake,
            'camera_model' => $cameraModel,
            'lens' => $lens,
            'lens_model' => $lens,
            'focal_length' => $focalLength,
            'focal_length_35mm' => $focalLength35mm,
            'aperture' => $aperture,
            'shutter_speed' => $shutterSpeed,
            'iso' => $iso,
            'exposure_bias' => $exposureBias,
            'metering_mode' => $meteringMode,
            'white_balance' => $whiteBalance,
            'color_space' => $colorSpace,
            'flash' => $flash,
            'captured_at' => $capturedAt,
            'date' => $date,
            'color_palette' => $colorPalette,
            'exif_raw' => ! empty($exifData) ? $exifData : null,
        ];
    }

    /**
     * Store an uploaded file using Laravel's filesystem abstraction with a cryptographically
     * secure random filename inside the dedicated originals directory.
     * Generates separate thumbnails and optimized responsive copies while preserving the original untouched.
     *
     * @return array<string, mixed>
     */
    public function storeUploadedFile(UploadedFile $file, string $preferredTitle = ''): array
    {
        // Service-layer defense-in-depth: never store executable, spoofed, or polyglot uploads
        SafeUploadFile::assertSafeImage($file);

        $originalName = $file->getClientOriginalName();
        $extension = $this->resolveSafeExtension($file);

        // Cryptographically secure random filename — no original filename, slug, or timestamp leaked
        $uniqueName = bin2hex(random_bytes(16)).'.'.$extension;
        $disk = Storage::disk(self::STORAGE_DISK);

        // Stream original upload untouched into dedicated originals directory via Laravel filesystem abstraction
        $storagePath = $disk->putFileAs(self::ORIGINALS_DIR, $file, $uniqueName);
        if (! is_string($storagePath) || $storagePath === '') {
            throw new \RuntimeException('Failed to store uploaded image on disk.');
        }

        $absolutePath = $disk->path($storagePath);
        $relativeSrc = '/storage/'.ltrim($storagePath, '/');

        $metadata = $this->extractMetadata($absolutePath, $originalName);
        $metadata['src'] = $relativeSrc;

        // Generate separate thumbnails (media/thumbnails/) and optimized copies (media/optimized/)
        $variants = $this->generateVariants($absolutePath, $uniqueName, (string) ($metadata['mime_type'] ?? $file->getMimeType()));
        if (! empty($variants)) {
            $metadata['variants'] = $variants;
        }

        return $metadata;
    }

    /**
     * Store an uploaded document (e.g. portfolio resume PDF/DOC/DOCX) using Laravel's
     * filesystem abstraction with a cryptographically secure random filename.
     */
    public function storeUploadedDocument(UploadedFile $file, string $directory = 'documents/resumes'): string
    {
        $error = SafeUploadFile::document()->inspectFile($file);
        if ($error !== null) {
            throw new \InvalidArgumentException($error);
        }

        $ext = strtolower($file->getClientOriginalExtension());
        if (! in_array($ext, ['pdf', 'doc', 'docx'], true)) {
            $ext = 'pdf';
        }

        $uniqueName = bin2hex(random_bytes(16)).'.'.$ext;
        $storagePath = Storage::disk(self::STORAGE_DISK)->putFileAs(trim($directory, '/'), $file, $uniqueName);
        if (! is_string($storagePath) || $storagePath === '') {
            throw new \RuntimeException('Failed to store uploaded document on disk.');
        }

        return '/storage/'.ltrim($storagePath, '/');
    }

    /**
     * Generate separate thumbnails (media/thumbnails/) and optimized display copies (media/optimized/)
     * for an uploaded image. The original file in media/originals/ is never modified and never reused
     * as a thumbnail or optimized copy path.
     *
     * @param  string  $absolutePath  Absolute path to the already-stored original
     * @param  string  $filename  Filename of the original (e.g. abc123...def.jpg)
     * @param  string  $mimeType  MIME type of the image
     * @return array<string, string> e.g. ['thumbnail'=>'/storage/media/thumbnails/...', 'medium'=>'/storage/media/optimized/...', 'large'=>'/storage/media/optimized/...']
     */
    public function generateVariants(string $absolutePath, string $filename, string $mimeType): array
    {
        $gdMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
        if (! function_exists('imagecreatefromjpeg') || ! in_array($mimeType, $gdMimes, true)) {
            return [];
        }

        if (! file_exists($absolutePath) || ! is_readable($absolutePath)) {
            return [];
        }

        $src = $this->createGdImage($absolutePath, $mimeType);
        if (! $src) {
            return [];
        }

        // Normalize EXIF orientation on derivative copies while leaving the original untouched
        if ($mimeType === 'image/jpeg' || $mimeType === 'image/jpg') {
            $src = $this->applyExifOrientation($src, $absolutePath);
        }

        $origWidth = imagesx($src);
        $origHeight = imagesy($src);

        $disk = Storage::disk(self::STORAGE_DISK);
        $basename = pathinfo($filename, PATHINFO_FILENAME);
        $useWebp = function_exists('imagewebp');
        $preserveAlpha = in_array($mimeType, ['image/png', 'image/webp', 'image/avif'], true);

        if ($useWebp) {
            $outputFormat = 'webp';
            $outputExt = 'webp';
        } elseif ($mimeType === 'image/png') {
            $outputFormat = 'png';
            $outputExt = 'png';
        } else {
            $outputFormat = 'jpeg';
            $outputExt = 'jpg';
        }

        $variants = [];

        foreach (self::VARIANT_SPECS as $variantName => $spec) {
            if ($origWidth < $spec['min_source_width']) {
                continue;
            }

            // Never upscale: cap derivative dimensions at the original dimensions
            $targetWidth = min($origWidth, $spec['max_width']);
            $scale = $targetWidth / $origWidth;
            $targetHeight = max(1, (int) round($origHeight * $scale));

            $dst = imagecreatetruecolor($targetWidth, $targetHeight);

            if ($preserveAlpha) {
                imagealphablending($dst, false);
                imagesavealpha($dst, true);
                $transparent = imagecolorallocatealpha($dst, 0, 0, 0, 127);
                if ($transparent !== false) {
                    imagefill($dst, 0, 0, $transparent);
                }
            }

            imagecopyresampled($dst, $src, 0, 0, 0, 0, $targetWidth, $targetHeight, $origWidth, $origHeight);

            $variantFilename = $basename.'-'.$variantName.'.'.$outputExt;
            $variantStoragePath = $spec['dir'].'/'.$variantFilename;

            ob_start();
            match ($outputFormat) {
                'webp' => imagewebp($dst, null, $spec['quality']),
                'png' => imagepng($dst, null, 6),
                default => imagejpeg($dst, null, $spec['quality']),
            };
            $imageData = ob_get_clean();

            imagedestroy($dst);

            if ($imageData !== false && $imageData !== '') {
                // Explicitly strip any EXIF, GPS, XMP, IPTC, or comment chunks from public derivatives
                $cleanImageData = $this->stripPrivateMetadataFromBinary($imageData, $outputFormat);
                $disk->put($variantStoragePath, $cleanImageData);
                $variants[$variantName] = '/storage/'.$variantStoragePath;
            }
        }

        imagedestroy($src);

        return $variants;
    }

    /**
     * Validate that a URL or asset path is strictly a safe public web URL
     * (/storage/..., /images/..., /uploads/..., or http(s)://...) and NEVER a private server filesystem path.
     */
    public static function isSafePublicUrl(?string $value): bool
    {
        if ($value === null || trim($value) === '') {
            return false;
        }

        $value = trim($value);

        // Decode up to 3 passes to catch URL-encoded and double-encoded traversal (%2e%2e, %252e, %5c, %00)
        $decoded = $value;
        for ($i = 0; $i < 3; $i++) {
            if (
                str_contains($decoded, "\0")
                || str_contains($decoded, '\\')
                || str_contains($decoded, '..')
                || preg_match('#^[a-zA-Z]:#', $decoded)
                || preg_match('#^file://#i', $decoded)
            ) {
                return false;
            }

            if (preg_match('#^/(var|etc|home|srv|tmp|root|proc|sys|opt|usr|Users|Windows|mnt)/#i', $decoded)) {
                return false;
            }
            if (preg_match('#(^|/)storage/app(/|$)#i', $decoded)) {
                return false;
            }

            $next = rawurldecode($decoded);
            if ($next === $decoded) {
                break;
            }
            $decoded = $next;
        }

        // Allow only explicit public root-relative web asset prefixes or http(s) URLs
        if (preg_match('#^/(storage|images|uploads)/[^\s]+$#', $decoded)) {
            return true;
        }

        if (preg_match('#^https?://[^\s]+$#i', $value)) {
            return true;
        }

        return false;
    }

    /**
     * Sanitize a public asset URL — returns null if the value looks like a private server filesystem path.
     */
    public static function sanitizePublicUrl(?string $value): ?string
    {
        return self::isSafePublicUrl($value) ? trim((string) $value) : null;
    }

    /**
     * Strip any client/server directory path components from a filename, returning only the safe basename.
     */
    public static function sanitizeFilename(?string $filename): ?string
    {
        if ($filename === null || trim($filename) === '') {
            return null;
        }

        $normalized = str_replace(['\\', "\0"], ['/', ''], trim($filename));
        $base = basename($normalized);
        $base = preg_replace('/[^\x20-\x7E]/', '', $base);

        return ($base === '' || $base === '.' || $base === '..') ? null : $base;
    }

    /**
     * Resolve a validated public URL (/storage/... or /images/...) to its absolute filesystem path
     * strictly contained inside the allowed public storage or public directory root.
     */
    public function resolveAbsolutePath(?string $publicUrl): ?string
    {
        if (! self::isSafePublicUrl($publicUrl) || preg_match('#^https?://#i', (string) $publicUrl)) {
            return null;
        }

        if (str_starts_with((string) $publicUrl, '/storage/')) {
            $relative = ltrim(substr((string) $publicUrl, strlen('/storage/')), '/');
            $disk = Storage::disk(self::STORAGE_DISK);
            if (! $disk->exists($relative)) {
                return null;
            }

            return $this->ensureWithinRoot($disk->path($relative), $disk->path(''));
        }

        if (str_starts_with((string) $publicUrl, '/images/') || str_starts_with((string) $publicUrl, '/uploads/')) {
            $candidate = public_path(ltrim((string) $publicUrl, '/'));

            return $this->ensureWithinRoot($candidate, public_path());
        }

        return null;
    }

    /**
     * Verify via realpath() that a candidate filesystem path exists strictly inside an allowed root directory.
     */
    protected function ensureWithinRoot(string $candidatePath, string $allowedRoot): ?string
    {
        $realRoot = realpath($allowedRoot);
        $realCandidate = realpath($candidatePath);

        if ($realRoot === false || $realCandidate === false) {
            return null;
        }

        $normalizedRoot = rtrim(str_replace('\\', '/', $realRoot), '/').'/';
        $normalizedCandidate = str_replace('\\', '/', $realCandidate);

        return str_starts_with($normalizedCandidate, $normalizedRoot) ? $realCandidate : null;
    }

    /**
     * Delete a stored original and all of its separate thumbnail & optimized derivative copies.
     * Supports the separated media/* directories as well as legacy images/uploads/* paths.
     *
     * @param  array<string, string>|null  $variants
     */
    public function deleteStoredAsset(?string $src, ?array $variants = null): void
    {
        $disk = Storage::disk(self::STORAGE_DISK);

        // 1. Delete original file if it is a safe public URL inside managed upload storage
        if ($src && self::isSafePublicUrl($src)) {
            if (str_starts_with($src, '/storage/')) {
                $storagePath = ltrim(substr($src, strlen('/storage/')), '/');
                if (
                    str_starts_with($storagePath, self::ORIGINALS_DIR.'/')
                    || str_starts_with($storagePath, 'images/uploads/')
                ) {
                    $disk->delete($storagePath);
                }
            } elseif (str_starts_with($src, '/images/uploads/')) {
                $legacyPath = $this->ensureWithinRoot(
                    public_path(ltrim($src, '/')),
                    public_path('images/uploads')
                );
                if ($legacyPath !== null && file_exists($legacyPath)) {
                    @unlink($legacyPath);
                }
            }
        }

        // 2. Delete all separate thumbnails and optimized display copies
        if (is_array($variants)) {
            $managedDerivativePrefixes = [
                self::THUMBNAILS_DIR.'/',
                self::OPTIMIZED_DIR.'/',
                'images/uploads/variants/',
            ];

            foreach (array_unique(array_filter($variants, 'is_string')) as $variantUrl) {
                if (! self::isSafePublicUrl($variantUrl) || ! str_starts_with($variantUrl, '/storage/')) {
                    continue;
                }

                $variantPath = ltrim(substr($variantUrl, strlen('/storage/')), '/');
                foreach ($managedDerivativePrefixes as $prefix) {
                    if (str_starts_with($variantPath, $prefix)) {
                        $disk->delete($variantPath);
                        break;
                    }
                }
            }
        }
    }

    /**
     * Resolve a safe normalized extension strictly from the server-sniffed MIME type
     * (never trusting the client-supplied filename extension).
     */
    protected function resolveSafeExtension(UploadedFile $file): string
    {
        $mime = strtolower((string) $file->getMimeType());

        return match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/avif' => 'avif',
            default => throw new \InvalidArgumentException("Unsupported image MIME type: {$mime}"),
        };
    }

    /**
     * Load a GD image resource from disk for supported raster formats.
     */
    protected function createGdImage(string $absolutePath, string $mimeType): \GdImage|false
    {
        return match ($mimeType) {
            'image/png' => @imagecreatefrompng($absolutePath),
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($absolutePath) : false,
            'image/avif' => function_exists('imagecreatefromavif') ? @imagecreatefromavif($absolutePath) : false,
            default => @imagecreatefromjpeg($absolutePath),
        };
    }

    /**
     * Apply EXIF orientation rotation to a GD resource (without altering the original file on disk).
     */
    protected function applyExifOrientation(\GdImage $image, string $absolutePath): \GdImage
    {
        if (! function_exists('exif_read_data')) {
            return $image;
        }

        $exif = @exif_read_data($absolutePath);
        $orientation = is_array($exif) ? ($exif['Orientation'] ?? null) : null;

        return match ($orientation) {
            3 => imagerotate($image, 180, 0) ?: $image,
            6 => imagerotate($image, -90, 0) ?: $image,
            8 => imagerotate($image, 90, 0) ?: $image,
            default => $image,
        };
    }

    /**
     * Compute aspect ratio string and orientation.
     */
    protected function calculateAspectRatio(int $width, int $height): string
    {
        if ($width === 0 || $height === 0) {
            return '3:2 Landscape';
        }

        $gcd = $this->greatestCommonDivisor($width, $height);
        $wRatio = round($width / $gcd);
        $hRatio = round($height / $gcd);

        // Approximate common photographic ratios
        $ratioVal = $width / $height;
        $canonical = '';

        if (abs($ratioVal - (3 / 2)) < 0.05) {
            $canonical = '3:2';
        } elseif (abs($ratioVal - (2 / 3)) < 0.05) {
            $canonical = '2:3';
        } elseif (abs($ratioVal - (16 / 9)) < 0.05) {
            $canonical = '16:9';
        } elseif (abs($ratioVal - (9 / 16)) < 0.05) {
            $canonical = '9:16';
        } elseif (abs($ratioVal - (4 / 3)) < 0.05) {
            $canonical = '4:3';
        } elseif (abs($ratioVal - (3 / 4)) < 0.05) {
            $canonical = '3:4';
        } elseif (abs($ratioVal - 1.0) < 0.05) {
            $canonical = '1:1';
        } elseif (abs($ratioVal - (5 / 4)) < 0.05) {
            $canonical = '5:4';
        } elseif (abs($ratioVal - (4 / 5)) < 0.05) {
            $canonical = '4:5';
        } else {
            $canonical = "{$wRatio}:{$hRatio}";
        }

        if ($width > $height) {
            return "{$canonical} Landscape";
        } elseif ($height > $width) {
            return "{$canonical} Portrait";
        }

        return '1:1 Square';
    }

    /**
     * Calculate greatest common divisor.
     */
    protected function greatestCommonDivisor(int $a, int $b): int
    {
        return ($b === 0) ? $a : $this->greatestCommonDivisor($b, $a % $b);
    }

    /**
     * Parse rational values from EXIF like "350/10" or "1/250".
     */
    protected function parseRational(mixed $val): float
    {
        if (is_numeric($val)) {
            return (float) $val;
        }

        if (is_string($val) && str_contains($val, '/')) {
            $parts = explode('/', $val);
            if (count($parts) === 2 && (float) $parts[1] != 0) {
                return (float) $parts[0] / (float) $parts[1];
            }
        }

        return (float) $val;
    }

    /**
     * Format exposure time to human-readable photography shutter speed string.
     */
    protected function formatShutterSpeed(mixed $exposure): string
    {
        if (is_string($exposure) && str_contains($exposure, '/')) {
            return $exposure.'s';
        }

        $expVal = (float) $exposure;
        if ($expVal <= 0) {
            return '1/250s';
        }

        if ($expVal >= 1) {
            return round($expVal, 1).'s';
        }

        $denom = round(1 / $expVal);

        return "1/{$denom}s";
    }

    /**
     * Extract dominant dark architectural color palette (5 hex values) using GD.
     *
     * @return list<string>
     */
    protected function extractColorPalette(string $filePath, string $mimeType): array
    {
        if (! function_exists('imagecreatefromjpeg') || ! in_array($mimeType, ['image/jpeg', 'image/png', 'image/webp', 'image/avif'], true)) {
            return ['#0a0a0a', '#171717', '#262626', '#404040', '#737373'];
        }

        try {
            $img = match ($mimeType) {
                'image/jpeg' => @imagecreatefromjpeg($filePath),
                'image/png' => @imagecreatefrompng($filePath),
                'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($filePath) : null,
                'image/avif' => function_exists('imagecreatefromavif') ? @imagecreatefromavif($filePath) : null,
            };

            if (! $img) {
                return ['#0a0a0a', '#171717', '#262626', '#404040', '#737373'];
            }

            // Downsample to 24x24 for fast color sampling
            $thumb = imagecreatetruecolor(24, 24);
            $origW = imagesx($img);
            $origH = imagesy($img);

            imagecopyresampled($thumb, $img, 0, 0, 0, 0, 24, 24, $origW, $origH);

            $colors = [];
            for ($x = 0; $x < 24; $x += 2) {
                for ($y = 0; $y < 24; $y += 2) {
                    $rgb = imagecolorat($thumb, $x, $y);
                    $r = ($rgb >> 16) & 0xFF;
                    $g = ($rgb >> 8) & 0xFF;
                    $b = $rgb & 0xFF;

                    // Quantize to reduce near-duplicates
                    $rQ = round($r / 20) * 20;
                    $gQ = round($g / 20) * 20;
                    $bQ = round($b / 20) * 20;

                    $hex = sprintf('#%02x%02x%02x', min(255, $rQ), min(255, $gQ), min(255, $bQ));
                    $colors[$hex] = ($colors[$hex] ?? 0) + 1;
                }
            }

            imagedestroy($thumb);
            imagedestroy($img);

            arsort($colors);

            return array_slice(array_keys($colors), 0, 5);
        } catch (\Throwable $e) {
            return ['#0a0a0a', '#171717', '#262626', '#404040', '#737373'];
        }
    }

    /**
     * Private EXIF sections that must never be retained in stored metadata or public payloads.
     */
    protected const PRIVATE_EXIF_SECTIONS = [
        'GPS',
        'FILE',
        'THUMBNAIL',
        'MAKERNOTE',
        'COMMENT',
        'WINXP',
    ];

    /**
     * Private / identifying EXIF tags stripped from extracted metadata.
     */
    protected const PRIVATE_EXIF_KEYS = [
        'filename',
        'filepath',
        'directory',
        'sourcefile',
        'gpsinfo',
        'gps_ifd_pointer',
        'makernote',
        'ownername',
        'cameraownername',
        'artist',
        'author',
        'bodyserialnumber',
        'internalserialnumber',
        'lensserialnumber',
        'serialnumber',
        'cameraserialnumber',
        'imageuniqueid',
        'usercomment',
        'xpauthor',
        'xpcomment',
        'xpsubject',
        'xptitle',
        'xpkeywords',
        'hostcomputer',
        'documentname',
        'software',
        'copyright',
        'copyright.photographer',
        'copyright.editor',
        'thumbnail',
    ];

    /**
     * Explicitly strip GPS, EXIF, XMP, IPTC, MakerNote, and comment metadata chunks
     * from an encoded image binary (WebP, JPEG, or PNG) before serving publicly.
     */
    public function stripPrivateMetadataFromBinary(string $binary, string $format): string
    {
        return match (strtolower($format)) {
            'webp' => $this->stripWebpMetadata($binary),
            'jpeg', 'jpg' => $this->stripJpegMetadata($binary),
            'png' => $this->stripPngMetadata($binary),
            default => $binary,
        };
    }

    /**
     * Inspect an image file on disk and report whether it still contains private binary
     * metadata chunks (EXIF, GPS, XMP, IPTC, comments, or ancillary text/time chunks).
     */
    public function hasPrivateImageMetadata(string $absolutePath): bool
    {
        if (! file_exists($absolutePath) || ! is_readable($absolutePath)) {
            return false;
        }

        $binary = file_get_contents($absolutePath);
        if ($binary === false || strlen($binary) < 12) {
            return false;
        }

        // WebP: check RIFF chunks for EXIF or XMP
        if (substr($binary, 0, 4) === 'RIFF' && substr($binary, 8, 4) === 'WEBP') {
            $pos = 12;
            $len = strlen($binary);
            while ($pos + 8 <= $len) {
                $fourCc = substr($binary, $pos, 4);
                $unpacked = unpack('V', substr($binary, $pos + 4, 4));
                if ($unpacked === false) {
                    break;
                }
                $chunkSize = (int) $unpacked[1];
                if (in_array($fourCc, ['EXIF', 'XMP '], true)) {
                    return true;
                }
                $pos += 8 + $chunkSize + ($chunkSize % 2);
            }

            return false;
        }

        // JPEG: check for APP1-APP15 (EXIF/GPS/XMP/IPTC) or COM segments
        if (substr($binary, 0, 2) === "\xFF\xD8") {
            $pos = 2;
            $len = strlen($binary);
            while ($pos + 2 <= $len) {
                if ($binary[$pos] !== "\xFF") {
                    break;
                }
                while ($pos < $len && $binary[$pos] === "\xFF") {
                    $pos++;
                }
                if ($pos >= $len) {
                    break;
                }
                $marker = ord($binary[$pos]);
                $pos++;

                if ($marker === 0xD9 || $marker === 0xDA) {
                    break;
                }
                if ($marker === 0x01 || ($marker >= 0xD0 && $marker <= 0xD8)) {
                    continue;
                }
                if (($marker >= 0xE1 && $marker <= 0xEF) || $marker === 0xFE) {
                    return true;
                }
                if ($pos + 2 > $len) {
                    break;
                }
                $unpacked = unpack('n', substr($binary, $pos, 2));
                if ($unpacked === false) {
                    break;
                }
                $segLen = (int) $unpacked[1];
                if ($segLen < 2) {
                    break;
                }
                $pos += $segLen;
            }

            return false;
        }

        // PNG: check for eXIf, tEXt, iTXt, zTXt, or tIME chunks
        if (substr($binary, 0, 8) === "\x89PNG\r\n\x1a\n") {
            $pos = 8;
            $len = strlen($binary);
            $privateChunks = ['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'];
            while ($pos + 12 <= $len) {
                $unpacked = unpack('N', substr($binary, $pos, 4));
                if ($unpacked === false) {
                    break;
                }
                $chunkLen = (int) $unpacked[1];
                $chunkType = substr($binary, $pos + 4, 4);
                if (in_array($chunkType, $privateChunks, true)) {
                    return true;
                }
                $pos += 12 + $chunkLen;
                if ($chunkType === 'IEND') {
                    break;
                }
            }

            return false;
        }

        return false;
    }

    /**
     * Strip EXIF and XMP RIFF chunks from a WebP binary while preserving pixel & alpha data.
     */
    protected function stripWebpMetadata(string $binary): string
    {
        if (strlen($binary) < 12 || substr($binary, 0, 4) !== 'RIFF' || substr($binary, 8, 4) !== 'WEBP') {
            return $binary;
        }

        $pos = 12;
        $len = strlen($binary);
        $chunksOut = '';

        while ($pos + 8 <= $len) {
            $fourCc = substr($binary, $pos, 4);
            $unpacked = unpack('V', substr($binary, $pos + 4, 4));
            if ($unpacked === false) {
                break;
            }
            $chunkSize = (int) $unpacked[1];
            $paddedSize = $chunkSize + ($chunkSize % 2);
            $totalBytes = 8 + $paddedSize;

            if ($pos + $totalBytes > $len) {
                $chunksOut .= substr($binary, $pos);
                break;
            }

            if (! in_array($fourCc, ['EXIF', 'XMP '], true)) {
                $chunkBytes = substr($binary, $pos, $totalBytes);

                // Clear EXIF (0x08) and XMP (0x04) feature flags in VP8X extended header
                if ($fourCc === 'VP8X' && $chunkSize >= 10) {
                    $flags = ord($chunkBytes[8]);
                    $chunkBytes[8] = chr($flags & ~(0x08 | 0x04));
                }

                $chunksOut .= $chunkBytes;
            }

            $pos += $totalBytes;
        }

        return 'RIFF'.pack('V', 4 + strlen($chunksOut)).'WEBP'.$chunksOut;
    }

    /**
     * Strip APP1-APP15 (EXIF/GPS/XMP/IPTC/ICC) and COM comment segments from a JPEG binary.
     */
    protected function stripJpegMetadata(string $binary): string
    {
        if (strlen($binary) < 4 || substr($binary, 0, 2) !== "\xFF\xD8") {
            return $binary;
        }

        $out = "\xFF\xD8";
        $pos = 2;
        $len = strlen($binary);

        while ($pos < $len) {
            if ($binary[$pos] !== "\xFF") {
                $out .= substr($binary, $pos);
                break;
            }

            while ($pos < $len && $binary[$pos] === "\xFF") {
                $pos++;
            }
            if ($pos >= $len) {
                break;
            }

            $marker = ord($binary[$pos]);
            $pos++;

            if ($marker === 0xD9) {
                $out .= "\xFF\xD9";
                break;
            }

            if ($marker === 0xDA) {
                // Start of Scan: copy remaining entropy-coded image data verbatim through EOI
                $out .= "\xFF\xDA".substr($binary, $pos);
                break;
            }

            if ($marker === 0x01 || ($marker >= 0xD0 && $marker <= 0xD8)) {
                $out .= "\xFF".chr($marker);

                continue;
            }

            if ($pos + 2 > $len) {
                break;
            }

            $unpacked = unpack('n', substr($binary, $pos, 2));
            if ($unpacked === false) {
                break;
            }
            $segLen = (int) $unpacked[1];
            if ($segLen < 2 || $pos + $segLen > $len) {
                break;
            }

            $segBody = substr($binary, $pos, $segLen);
            $pos += $segLen;

            // Drop APP1-APP15 (EXIF, GPS, XMP, IPTC, Photoshop, Adobe) and COM comments
            if (($marker >= 0xE1 && $marker <= 0xEF) || $marker === 0xFE) {
                continue;
            }

            $out .= "\xFF".chr($marker).$segBody;
        }

        return $out;
    }

    /**
     * Strip eXIf, tEXt, iTXt, zTXt, and tIME ancillary metadata chunks from a PNG binary.
     */
    protected function stripPngMetadata(string $binary): string
    {
        $signature = "\x89PNG\r\n\x1a\n";
        if (strlen($binary) < 8 || substr($binary, 0, 8) !== $signature) {
            return $binary;
        }

        $out = $signature;
        $pos = 8;
        $len = strlen($binary);
        $stripChunks = ['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'];

        while ($pos + 12 <= $len) {
            $unpacked = unpack('N', substr($binary, $pos, 4));
            if ($unpacked === false) {
                break;
            }
            $chunkLen = (int) $unpacked[1];
            $chunkType = substr($binary, $pos + 4, 4);
            $totalBytes = 12 + $chunkLen;

            if ($pos + $totalBytes > $len) {
                $out .= substr($binary, $pos);
                break;
            }

            if (! in_array($chunkType, $stripChunks, true)) {
                $out .= substr($binary, $pos, $totalBytes);
            }

            $pos += $totalBytes;

            if ($chunkType === 'IEND') {
                break;
            }
        }

        return $out;
    }

    /**
     * Sanitize raw EXIF values: strip GPS coordinates, camera/lens serial numbers,
     * owner/author names, MakerNote, embedded thumbnails, and private comments,
     * while preserving safe UTF-8 technical exposure parameters.
     *
     * @param  array<array-key, mixed>  $data
     * @return array<string, mixed>
     */
    protected function sanitizeExif(array $data): array
    {
        $clean = [];
        foreach ($data as $key => $val) {
            $keyStr = (string) $key;
            $upperKey = strtoupper($keyStr);
            $lowerKey = strtolower($keyStr);

            // Drop entire private sections (GPS, THUMBNAIL, MAKERNOTE, COMMENT, WINXP)
            if (in_array($upperKey, self::PRIVATE_EXIF_SECTIONS, true)) {
                continue;
            }

            // Drop any GPS tag, private/identifying tag, or opaque UndefinedTag dump
            if (
                str_starts_with($lowerKey, 'gps')
                || str_starts_with($lowerKey, 'undefinedtag:')
                || in_array($lowerKey, self::PRIVATE_EXIF_KEYS, true)
            ) {
                continue;
            }

            if (is_array($val)) {
                $nested = $this->sanitizeExif($val);
                if (! empty($nested)) {
                    $clean[$key] = $nested;
                }
            } elseif (is_string($val)) {
                // Remove binary control characters
                $cleanVal = mb_convert_encoding($val, 'UTF-8', 'UTF-8');
                $clean[$key] = preg_replace('/[^\x20-\x7E\t\r\n]/', '', $cleanVal);
            } elseif (is_scalar($val)) {
                $clean[$key] = $val;
            }
        }

        return $clean;
    }
}
