<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('category_modifier_group', function (Blueprint $table) {
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->foreignId('modifier_group_id')->constrained()->cascadeOnDelete();
            $table->primary(['category_id', 'modifier_group_id']);
        });

        // Isi awal dari produk yang sudah memakai grupnya.
        DB::table('category_modifier_group')->insertUsing(
            ['category_id', 'modifier_group_id'],
            DB::table('product_modifier_group')
                ->join('products', 'products.id', '=', 'product_modifier_group.product_id')
                ->select('products.category_id', 'product_modifier_group.modifier_group_id')
                ->distinct()
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('category_modifier_group');
    }
};
