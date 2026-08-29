<?php

namespace App\Console\Commands;

use App\Models\PageView;
use Illuminate\Console\Command;

class CleanupPageViews extends Command
{
    protected $signature = 'pageviews:cleanup';
    protected $description = 'Hapus data page_views lebih dari 30 hari';

    public function handle(): int
    {
        $deleted = PageView::where('created_at', '<', now()->subDays(30))->delete();
        $this->info("Deleted {$deleted} old page views.");
        return self::SUCCESS;
    }
}
