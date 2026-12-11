<?php

namespace App\Support;

/**
 * Sanitizes a client-supplied original filename before it is stored or
 * sent back as a download name (security review L4). The framework
 * already sanitizes Content-Disposition headers, but path separators,
 * control characters and leading dots in a stored name are still
 * surprising on the receiving filesystem (e.g. "../../x.pdf" or a
 * hidden ".bashrc"), so strip them at the boundary.
 */
class DownloadName
{
    public static function sanitize(?string $name, string $fallback = 'download'): string
    {
        $name = trim((string) $name);

        // Drop any directory component, whichever separator was used.
        $name = str_replace('\\', '/', $name);
        $name = basename($name);

        // Remove control characters and header/filesystem-hostile chars.
        $name = preg_replace('/[\x00-\x1F\x7F"\/\\\\:*?<>|]/u', '', $name) ?? '';

        // No leading dots (hidden files, ".." remnants), no trailing
        // dots/spaces (Windows strips them and can change the extension).
        $name = trim($name, ". \t");

        if ($name === '') {
            return $fallback;
        }

        // Keep the name (and its extension) within common filesystem
        // limits even for multibyte names.
        if (mb_strlen($name) > 200) {
            $extension = pathinfo($name, PATHINFO_EXTENSION);
            $stem = $extension !== '' ? mb_substr($name, 0, -(mb_strlen($extension) + 1)) : $name;
            $keep = $extension !== '' ? 200 - mb_strlen($extension) - 1 : 200;
            $name = mb_substr($stem, 0, max(1, $keep)).($extension !== '' ? '.'.$extension : '');
        }

        return $name;
    }
}
