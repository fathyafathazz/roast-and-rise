<?php

return [
    'demo_mode' => (bool) env('APP_DEMO_MODE', false),
    'timezone' => 'Asia/Jakarta',
    'payment_driver' => env('PAYMENT_DRIVER', 'manual'),
    'payment_expiry_minutes' => (int) env('ORDER_PAYMENT_EXPIRY_MINUTES', 15),
    'point_earn_unit' => 10000,
    'point_value_rupiah' => 100,
    'point_max_redeem_percent' => 50,
    'navbar_dock_on_scroll' => (bool) env('NAVBAR_DOCK_ON_SCROLL', true),
];
