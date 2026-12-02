<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use GdImage;

/** Finds a document on a contrasting backdrop and corrects its photographed perspective. */
final class VerificationPhoto
{
    public static function straighten(GdImage $image): ?GdImage
    {
        $scale = 180 / max(imagesx($image), imagesy($image));
        $sample = imagescale($image, max(1, (int) round(imagesx($image) * $scale)), max(1, (int) round(imagesy($image) * $scale)));
        if ($sample === false) {
            return null;
        }

        try {
            $corners = self::documentCorners($sample);
            if ($corners === null) {
                return self::deskew($image, $sample);
            }
            $source = array_map(static fn (array $point): array => [
                $point[0] * imagesx($image) / imagesx($sample),
                $point[1] * imagesy($image) / imagesy($sample),
            ], $corners);

            return self::rectify($image, $source);
        } finally {
            imagedestroy($sample);
        }
    }

    /** @return list<array{float, float}>|null */
    private static function documentCorners(GdImage $sample): ?array
    {
        $width = imagesx($sample);
        $height = imagesy($sample);
        $area = $width * $height;
        if (min($width, $height) < 20) {
            return null;
        }
        $background = imagecolorat($sample, 2, 2);
        foreach ([[$width - 3, 2], [2, $height - 3], [$width - 3, $height - 3]] as [$x, $y]) {
            if (self::colorDistance($background, imagecolorat($sample, $x, $y)) > 95) {
                return null;
            }
        }
        $foreground = str_repeat("\0", $area);
        for ($y = 0; $y < $height; $y++) {
            for ($x = 0; $x < $width; $x++) {
                if (self::colorDistance($background, imagecolorat($sample, $x, $y)) >= 65) {
                    $foreground[$y * $width + $x] = "\1";
                }
            }
        }

        // Keep the dominant connected region so captions and objects outside the document do not set the crop.
        $largest = [];
        for ($index = 0; $index < $area; $index++) {
            if ($foreground[$index] === "\0") {
                continue;
            }
            $region = [$index];
            $foreground[$index] = "\0";
            for ($i = 0; $i < count($region); $i++) {
                $pixel = $region[$i];
                $column = $pixel % $width;
                foreach ([$column > 0 ? $pixel - 1 : -1, $column + 1 < $width ? $pixel + 1 : -1, $pixel - $width, $pixel + $width] as $next) {
                    if ($next >= 0 && $next < $area && $foreground[$next] !== "\0") {
                        $foreground[$next] = "\0";
                        $region[] = $next;
                    }
                }
            }
            if (count($region) > count($largest)) {
                $largest = $region;
            }
        }
        if (count($largest) < $area * 0.055 || count($largest) > $area * 0.87) {
            return null;
        }

        $scores = [INF, INF, INF, INF];
        $corners = [];
        foreach ($largest as $pixel) {
            $x = $pixel % $width;
            $y = intdiv($pixel, $width);
            foreach ([$x + $y, $y - $x, -$x - $y, $x - $y] as $corner => $score) {
                if ($score < $scores[$corner]) {
                    $scores[$corner] = $score;
                    $corners[$corner] = [(float) $x, (float) $y];
                }
            }
        }
        $quad = [$corners[0], $corners[1], $corners[2], $corners[3]];
        $polygonArea = 0.0;
        foreach ($quad as $index => [$x, $y]) {
            [$nextX, $nextY] = $quad[($index + 1) % 4];
            if (hypot($nextX - $x, $nextY - $y) < 17) {
                return null;
            }
            $polygonArea += $x * $nextY - $y * $nextX;
        }

        return $polygonArea / 2 >= count($largest) * 0.8 ? $quad : null;
    }

    private static function colorDistance(int $a, int $b): int
    {
        return abs(($a >> 16 & 255) - ($b >> 16 & 255))
            + abs(($a >> 8 & 255) - ($b >> 8 & 255))
            + abs(($a & 255) - ($b & 255));
    }

    /** @param list<array{float, float}> $corners */
    private static function rectify(GdImage $image, array $corners): ?GdImage
    {
        [[$x0, $y0], [$x1, $y1], [$x2, $y2], [$x3, $y3]] = $corners;
        $dx1 = $x1 - $x2;
        $dx2 = $x3 - $x2;
        $dy1 = $y1 - $y2;
        $dy2 = $y3 - $y2;
        $determinant = $dx1 * $dy2 - $dx2 * $dy1;
        if (abs($determinant) < 1) {
            return null;
        }
        $dx = $x0 - $x1 + $x2 - $x3;
        $dy = $y0 - $y1 + $y2 - $y3;
        $g = ($dx * $dy2 - $dx2 * $dy) / $determinant;
        $h = ($dx1 * $dy - $dx * $dy1) / $determinant;
        if (min(1 + $g, 1 + $h, 1 + $g + $h) < 0.25) {
            return null;
        }
        $a = $x1 - $x0 + $g * $x1;
        $b = $x3 - $x0 + $h * $x3;
        $d = $y1 - $y0 + $g * $y1;
        $e = $y3 - $y0 + $h * $y3;
        $width = (int) round(max(hypot($x1 - $x0, $y1 - $y0), hypot($x2 - $x3, $y2 - $y3)));
        $height = (int) round(max(hypot($x3 - $x0, $y3 - $y0), hypot($x2 - $x1, $y2 - $y1)));
        $scale = min(1.0, 2000 / max($width, $height));
        $width = max(2, (int) round($width * $scale));
        $height = max(2, (int) round($height * $scale));
        $result = imagecreatetruecolor($width, $height);
        imagefill($result, 0, 0, 0xFFFFFF);
        $sourceWidth = imagesx($image);
        $sourceHeight = imagesy($image);
        for ($y = 0; $y < $height; $y++) {
            $v = 1.04 * $y / ($height - 1) - 0.02;
            for ($x = 0; $x < $width; $x++) {
                $u = 1.04 * $x / ($width - 1) - 0.02;
                $denominator = 1 + $g * $u + $h * $v;
                if ($denominator <= 0) {
                    continue;
                }
                $sourceX = (int) round(($a * $u + $b * $v + $x0) / $denominator);
                $sourceY = (int) round(($d * $u + $e * $v + $y0) / $denominator);
                if ($sourceX >= 0 && $sourceX < $sourceWidth && $sourceY >= 0 && $sourceY < $sourceHeight) {
                    imagesetpixel($result, $x, $y, imagecolorat($image, $sourceX, $sourceY));
                }
            }
        }

        return $result;
    }

    private static function deskew(GdImage $image, GdImage $sample): ?GdImage
    {
        $width = imagesx($sample);
        $height = imagesy($sample);
        imagefilter($sample, IMG_FILTER_GRAYSCALE);
        $edges = [];
        for ($y = 2; $y < $height - 2; $y++) {
            for ($x = 2; $x < $width - 2; $x++) {
                $above = imagecolorat($sample, $x, $y - 1) & 255;
                $below = imagecolorat($sample, $x, $y + 1) & 255;
                if ($above - $below > 35) {
                    $edges[] = [$x - $width / 2, $y];
                }
            }
        }
        if (count($edges) < 50) {
            return null;
        }
        $bestAngle = 0;
        $best = $baseline = self::alignment($edges, 0);
        foreach (range(-32, 32, 2) as $angle) {
            $score = self::alignment($edges, $angle);
            if ($score > $best) {
                $best = $score;
                $bestAngle = $angle;
            }
        }
        if ($bestAngle === 0 || $best < $baseline * 1.12) {
            return null;
        }
        $rotated = imagerotate($image, $bestAngle, 0xFFFFFF);

        return $rotated === false ? null : $rotated;
    }

    /** @param list<array{float, int}> $edges */
    private static function alignment(array $edges, int $angle): int
    {
        $slope = tan(deg2rad($angle));
        $rows = [];
        foreach ($edges as [$x, $y]) {
            $row = (int) round($y - $slope * $x);
            $rows[$row] = ($rows[$row] ?? 0) + 1;
        }

        return array_sum(array_map(static fn (int $count): int => $count * $count, $rows));
    }
}
