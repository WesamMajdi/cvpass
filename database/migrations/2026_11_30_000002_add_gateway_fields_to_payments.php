<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Jawwal Pay API payments: the gateway's reference, its last status and the OTP tries left. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->string('gateway_ref')->nullable()->index();
            $table->string('gateway_status', 40)->nullable();
            $table->unsignedTinyInteger('attempts_left')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn(['gateway_ref', 'gateway_status', 'attempts_left']);
        });
    }
};
