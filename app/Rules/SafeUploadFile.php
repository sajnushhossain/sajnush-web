<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;

/**
 * Defense-in-depth upload validation rule preventing executable, script,
 * double-extension, spoofed-MIME, and polyglot file uploads.
 */
class SafeUploadFile implements ValidationRule
{
    /**
     * Executable, script, and server-configuration extensions forbidden anywhere in a filename
     * (including compound/double extensions such as "shell.php.jpg" or "exploit.phtml.png").
     */
    public const BLOCKED_EXTENSIONS = [
        'php', 'php3', 'php4', 'php5', 'php7', 'php8', 'phtml', 'phar', 'phps', 'pht', 'pgif', 'shtml',
        'exe', 'dll', 'bat', 'cmd', 'com', 'msi', 'scr', 'pif', 'cpl', 'hta',
        'vbs', 'vbe', 'js', 'jse', 'mjs', 'cjs', 'wsf', 'wsh', 'ps1', 'psm1', 'psd1',
        'sh', 'bash', 'zsh', 'ksh', 'csh', 'pl', 'py', 'rb', 'cgi', 'fcgi',
        'asp', 'aspx', 'asa', 'asax', 'ashx', 'asmx', 'cer', 'jsp', 'jspx', 'cfm', 'cfc',
        'swf', 'svg', 'svgz', 'html', 'htm', 'xhtml', 'xml', 'xsl', 'xslt',
        'htaccess', 'htpasswd', 'ini', 'env', 'config', 'conf', 'yaml', 'yml',
        'jar', 'war', 'ear', 'class', 'elf', 'bin', 'so', 'dylib', 'app', 'deb', 'rpm', 'dmg',
    ];

    /**
     * Allowed image formats: extension => allowed server-sniffed MIME types.
     */
    public const ALLOWED_IMAGES = [
        'jpg' => ['image/jpeg'],
        'jpeg' => ['image/jpeg'],
        'png' => ['image/png'],
        'webp' => ['image/webp'],
        'avif' => ['image/avif'],
    ];

    /**
     * Allowed document formats (for resume uploads): extension => allowed server-sniffed MIME types.
     */
    public const ALLOWED_DOCUMENTS = [
        'pdf' => ['application/pdf'],
        'doc' => ['application/msword', 'application/octet-stream'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip'],
    ];

    /**
     * @param  array<string, list<string>>  $allowedMap
     */
    public function __construct(
        protected array $allowedMap = self::ALLOWED_IMAGES,
        protected string $mode = 'image'
    ) {}

    public static function image(): self
    {
        return new self(self::ALLOWED_IMAGES, 'image');
    }

    public static function document(): self
    {
        return new self(self::ALLOWED_DOCUMENTS, 'document');
    }

    /**
     * Imperative service-layer guard throwing InvalidArgumentException if an uploaded image is unsafe.
     */
    public static function assertSafeImage(UploadedFile $file): void
    {
        $rule = self::image();
        $error = $rule->inspectFile($file);
        if ($error !== null) {
            throw new \InvalidArgumentException($error);
        }
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! $value instanceof UploadedFile) {
            return;
        }

        $error = $this->inspectFile($value);
        if ($error !== null) {
            $fail($error);
        }
    }

    /**
     * Inspect an UploadedFile across filename, extensions, MIME type, magic bytes, and payload signatures.
     * Returns null when safe, or a descriptive validation error message when rejected.
     */
    public function inspectFile(UploadedFile $file): ?string
    {
        $originalName = $file->getClientOriginalName();
        $decodedName = rawurldecode(rawurldecode($originalName));

        // 1. Reject directory traversal, path separators, null bytes, control chars, or dot-files
        if (
            str_contains($originalName, "\0")
            || str_contains($decodedName, "\0")
            || str_contains($originalName, '..')
            || str_contains($decodedName, '..')
            || str_contains($originalName, '/')
            || str_contains($originalName, '\\')
            || str_contains($decodedName, '/')
            || str_contains($decodedName, '\\')
            || preg_match('/[\x00-\x1F\x7F]/', $originalName)
            || str_starts_with(trim($originalName), '.')
        ) {
            return 'Uploaded filename contains directory traversal, path separators, or forbidden characters.';
        }

        $baseName = basename($originalName);

        // 2. Reject any executable/script/config extension anywhere in the filename (blocks double extensions like shell.php.jpg)
        $segments = explode('.', strtolower($baseName));
        if (count($segments) < 2) {
            return 'Uploaded file must include a valid file extension.';
        }

        $finalExtension = end($segments);
        $allExtensionParts = array_slice($segments, 1);

        foreach ($allExtensionParts as $extPart) {
            if (in_array($extPart, self::BLOCKED_EXTENSIONS, true)) {
                return 'Executable, script, and server-configuration files are strictly prohibited.';
            }
        }

        // 3. Enforce strict final extension allowlist
        if (! array_key_exists($finalExtension, $this->allowedMap)) {
            return "File extension '.{$finalExtension}' is not permitted for this upload.";
        }

        // 4. Verify actual file readability & server-sniffed MIME type via finfo (never trusting client header)
        $realPath = $file->getRealPath();
        if (! $realPath || ! is_readable($realPath)) {
            return 'Uploaded file could not be verified on the server.';
        }

        $sniffedMime = $this->sniffMimeType($realPath, $file);
        $allowedMimes = $this->allowedMap[$finalExtension];

        if (! in_array($sniffedMime, $allowedMimes, true)) {
            return 'Uploaded file content does not match its declared file extension.';
        }

        // 5. Inspect binary header magic bytes & scan for executable / polyglot script payloads
        $headerBytes = @file_get_contents($realPath, false, null, 0, 65536);
        if ($headerBytes === false || $headerBytes === '') {
            return 'Uploaded file appears to be empty or unreadable.';
        }

        if ($this->hasExecutableBinaryHeader($headerBytes)) {
            return 'Binary executable and shell script uploads are strictly prohibited.';
        }

        if (! $this->matchesExpectedMagicBytes($headerBytes, $finalExtension)) {
            return 'Uploaded file signature does not match an allowed format.';
        }

        if ($this->containsEmbeddedExecutableScript($realPath)) {
            return 'Uploaded file contains embedded executable script tags and was rejected.';
        }

        return null;
    }

    protected function sniffMimeType(string $realPath, UploadedFile $file): string
    {
        if (function_exists('finfo_open')) {
            $finfo = @finfo_open(FILEINFO_MIME_TYPE);
            if ($finfo) {
                $detected = @finfo_file($finfo, $realPath);
                finfo_close($finfo);
                if (is_string($detected) && $detected !== '') {
                    return strtolower($detected);
                }
            }
        }

        return strtolower((string) $file->getMimeType());
    }

    protected function hasExecutableBinaryHeader(string $bytes): bool
    {
        // Windows PE/MZ executable, Linux ELF, Mach-O (32/64/universal), Unix shebang (#!)
        return str_starts_with($bytes, 'MZ')
            || str_starts_with($bytes, "\x7FELF")
            || str_starts_with($bytes, "\xFE\xED\xFA\xCE")
            || str_starts_with($bytes, "\xCE\xFA\xED\xFE")
            || str_starts_with($bytes, "\xFE\xED\xFA\xCF")
            || str_starts_with($bytes, "\xCF\xFA\xED\xFE")
            || str_starts_with($bytes, "\xCA\xFE\xBA\xBE")
            || str_starts_with($bytes, '#!');
    }

    protected function matchesExpectedMagicBytes(string $bytes, string $extension): bool
    {
        return match ($extension) {
            'jpg', 'jpeg' => str_starts_with($bytes, "\xFF\xD8\xFF"),
            'png' => str_starts_with($bytes, "\x89PNG\r\n\x1A\n"),
            'webp' => strlen($bytes) >= 12 && substr($bytes, 0, 4) === 'RIFF' && substr($bytes, 8, 4) === 'WEBP',
            'avif' => strlen($bytes) >= 12 && substr($bytes, 4, 4) === 'ftyp'
                && (str_contains(substr($bytes, 8, 24), 'avif') || str_contains(substr($bytes, 8, 24), 'avis') || str_contains(substr($bytes, 8, 24), 'mif1')),
            'pdf' => str_starts_with($bytes, '%PDF-'),
            'doc' => str_starts_with($bytes, "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"),
            'docx' => str_starts_with($bytes, "PK\x03\x04"),
            default => false,
        };
    }

    protected function containsEmbeddedExecutableScript(string $realPath): bool
    {
        // Scan up to first 256 KB + tail 64 KB for PHP/ASP/HTML script polyglot markers
        $size = @filesize($realPath) ?: 0;
        $head = @file_get_contents($realPath, false, null, 0, 262144) ?: '';
        $sample = $head;

        if ($size > 262144) {
            $tailOffset = max(0, $size - 65536);
            $tail = @file_get_contents($realPath, false, null, $tailOffset, 65536) ?: '';
            $sample .= "\n".$tail;
        }

        // Match PHP open tags (<?php, <?=), script tags (<script), or server-side script tags (<% ... %>)
        return (bool) preg_match('/<\?(?:php|=)\b|<script[\s>]|<%\s/i', $sample);
    }
}
