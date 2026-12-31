<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Tes lama memeriksa harga tanpa pajak; tes pajak mengaktifkannya sendiri.
        config(['roast.tax_percent' => 0]);
    }
}
