<?php

use Illuminate\Foundation\DevCommands;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

// When developing under Laravel Herd, the web server (Nginx + FastCGI) is already running.
// Exclude redundant 'server' (php artisan serve) so 'artisan dev' runs cleanly without port conflicts.
DevCommands::except('server');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
