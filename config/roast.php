<?php

return [
    'demo_mode' => (bool) env('APP_DEMO_MODE', false),
    'timezone' => 'Asia/Jakarta',
    'payment_driver' => env('PAYMENT_DRIVER', 'manual'),
    'payment_expiry_minutes' => (int) env('ORDER_PAYMENT_EXPIRY_MINUTES', 15),
    // PB1 / PBJT makanan & minuman (persen). Isi 0 bila harga menu sudah termasuk pajak.
    'tax_percent' => (int) env('ORDER_TAX_PERCENT', 10),
    'address' => 'Jl. Kemang Timur No. 42, Jakarta Selatan',
    'point_earn_unit' => 10000,
    'point_value_rupiah' => 100,
    'point_max_redeem_percent' => 50,
    'navbar_dock_on_scroll' => (bool) env('NAVBAR_DOCK_ON_SCROLL', true),
];
