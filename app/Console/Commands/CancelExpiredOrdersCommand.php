<?php

namespace App\Console\Commands;

use App\Services\OrderCancellationService;
use Illuminate\Console\Command;

class CancelExpiredOrdersCommand extends Command
{
    protected $signature = 'orders:cancel-expired';

    protected $description = 'Membatalkan pesanan yang melewati batas waktu pembayaran dan mengembalikan stok.';

    public function handle(OrderCancellationService $cancellationService): int
    {
        $count = $cancellationService->cancelExpiredOrders();
        $this->info("Berhasil membatalkan {$count} pesanan kedaluwarsa.");

        return self::SUCCESS;
    }
}
