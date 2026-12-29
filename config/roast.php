<?php

return [
    'demo_mode' => (bool) env('APP_DEMO_MODE', false),
    'timezone' => 'Asia/Jakarta',
    'payment_driver' => env('PAYMENT_DRIVER', 'manual'),
    'payment_expiry_minutes' => (int) env('ORDER_PAYMENT_EXPIRY_MINUTES', 15),
];
