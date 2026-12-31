<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePettyCashRequest;
use App\Services\PettyCashService;
use App\Services\SalesReportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request, SalesReportService $reportService): Response
    {
        [$startDate, $endDate] = $this->resolveWibRange($request);

        return Inertia::render('Admin/Reports', $reportService->summarize($startDate, $endDate));
    }

    public function storePettyCash(StorePettyCashRequest $request, PettyCashService $pettyCashService): RedirectResponse
    {
        $validated = $request->validated();

        $pettyCashService->record(
            actor: $request->user(),
            type: $validated['type'],
            amount: (int) $validated['amount'],
            description: $validated['description'],
            category: $validated['category'] ?? 'operasional',
            entryDate: $validated['entry_date'] ?? null,
        );

        return back()->with('success', 'Catatan kas kecil berhasil disimpan.');
    }

    public function exportCsv(Request $request, SalesReportService $reportService): StreamedResponse
    {
        [$startDate, $endDate] = $this->resolveWibRange($request);
        $report = $reportService->summarize($startDate, $endDate);

        $filename = "roast-rise-report-{$startDate}-{$endDate}.csv";

        return response()->streamDownload(function () use ($report): void {
            $handle = fopen('php://output', 'w');

            fputcsv($handle, [
                'Order Number',
                'Waktu WIB',
                'Pelanggan',
                'Tipe Order',
                'Metode Bayar',
                'Subtotal (Rp)',
                'Diskon (Rp)',
                'Penjualan Bersih (Rp)',
                'PB1 (Rp)',
                'Total Dibayar (Rp)',
                'Platform Ojol',
                'Komisi Ojol (Rp)',
            ]);

            foreach ($report['orders'] as $row) {
                fputcsv($handle, [
                    SalesReportService::sanitizeCsvCell($row['order_number']),
                    SalesReportService::sanitizeCsvCell($row['created_at_wib']),
                    SalesReportService::sanitizeCsvCell($row['customer_name']),
                    SalesReportService::sanitizeCsvCell($row['order_type']),
                    SalesReportService::sanitizeCsvCell($row['payment_method']),
                    $row['subtotal'],
                    $row['discount_amount'],
                    $row['total_amount'] - $row['tax_amount'],
                    $row['tax_amount'],
                    $row['total_amount'],
                    SalesReportService::sanitizeCsvCell($row['ojol_platform'] ?? ''),
                    $row['ojol_commission_amount'],
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return array{0: string, 1: string}
     */
    protected function resolveWibRange(Request $request): array
    {
        $todayWib = now('Asia/Jakarta')->toDateString();

        $validated = $request->validate([
            'start_date' => ['nullable', 'date_format:Y-m-d'],
            'end_date' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $start = $validated['start_date'] ?? $todayWib;
        $end = $validated['end_date'] ?? $start;

        if ($start > $end) {
            [$start, $end] = [$end, $start];
        }

        return [$start, $end];
    }
}
