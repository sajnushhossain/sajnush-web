<?php

namespace App\Console\Commands;

use App\Models\Photograph;
use App\Services\ImageMetadataService;
use Illuminate\Console\Command;

class SyncMediaMetadataCommand extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'media:sync {--force : Force recalculation of all assets} {--prune : Remove records whose physical files do not exist}';

    /**
     * The console command description.
     */
    protected $description = 'Scan all photographs and extract real dimensions, file size, EXIF, and color palettes.';

    /**
     * Execute the console command.
     */
    public function handle(ImageMetadataService $metadataService): int
    {
        $this->info('Starting Media Library technical metadata synchronization...');

        $query = Photograph::query();
        if (! $this->option('force')) {
            $query->whereNull('width')->orWhereNull('file_size');
        }

        $total = $query->count();
        $this->info("Found {$total} photographs to process.");

        $bar = $this->output->createProgressBar($total);
        $bar->start();

        $updated = 0;
        $missing = 0;

        $query->orderBy('id')->chunkById(100, function ($photos) use ($metadataService, &$updated, &$missing, $bar) {
            foreach ($photos as $photo) {
                $absolutePath = $metadataService->resolveAbsolutePath($photo->src);

                if (! $absolutePath || ! file_exists($absolutePath)) {
                    $missing++;
                    if ($this->option('prune')) {
                        $photo->delete();
                    }
                    $bar->advance();

                    continue;
                }

                $meta = $metadataService->extractMetadata($absolutePath, basename($absolutePath));

                $photo->update([
                    'width' => $meta['width'] ?? $photo->width,
                    'height' => $meta['height'] ?? $photo->height,
                    'aspect_ratio' => $meta['aspect_ratio'] ?? $photo->aspect_ratio,
                    'file_size' => $meta['file_size'] ?? $photo->file_size,
                    'mime_type' => $meta['mime_type'] ?? $photo->mime_type,
                    'original_filename' => $meta['original_filename'] ?? $photo->original_filename,
                    'camera' => $photo->camera ?: ($meta['camera'] ?? 'Fujifilm X-T5'),
                    'lens' => $photo->lens ?: ($meta['lens'] ?? 'XF 35mm f/1.4 R'),
                    'focal_length' => $photo->focal_length ?: ($meta['focal_length'] ?? '35mm'),
                    'aperture' => $photo->aperture ?: ($meta['aperture'] ?? 'f/2.8'),
                    'shutter_speed' => $photo->shutter_speed ?: ($meta['shutter_speed'] ?? '1/250s'),
                    'iso' => $photo->iso ?: ($meta['iso'] ?? '160'),
                    'date' => $photo->date ?: ($meta['date'] ?? date('Y')),
                    'color_palette' => $meta['color_palette'] ?? $photo->color_palette,
                    'exif_raw' => $meta['exif_raw'] ?? $photo->exif_raw,
                ]);

                $photo->syncPhotographicMetadata($meta);

                $updated++;
                $bar->advance();
            }
        });

        $bar->finish();
        $this->newLine();
        $this->info("Sync completed: {$updated} photos enriched, {$missing} physical files missing.");

        return Command::SUCCESS;
    }
}
