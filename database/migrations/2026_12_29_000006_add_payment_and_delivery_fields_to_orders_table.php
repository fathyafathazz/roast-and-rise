<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_reference', 100)->nullable()->unique()->after('payment_method');
            $table->string('payment_url')->nullable()->after('payment_reference');
            $table->string('payment_proof_path')->nullable()->after('payment_url');
            $table->string('payment_proof_note')->nullable()->after('payment_proof_path');
            $table->foreignId('payment_verified_by')->nullable()->after('payment_proof_note')->constrained('users')->nullOnDelete();
            $table->string('delivery_status', 30)->nullable()->index()->after('order_status');
            $table->timestamp('expires_at')->nullable()->index()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropConstrainedForeignId('payment_verified_by');
            $table->dropColumn([
                'payment_reference',
                'payment_url',
                'payment_proof_path',
                'payment_proof_note',
                'delivery_status',
                'expires_at',
            ]);
        });
    }
};
