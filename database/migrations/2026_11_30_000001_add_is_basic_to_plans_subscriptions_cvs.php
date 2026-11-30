<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Basic plans give fewer extras: a CV made with a basic credit gets the basic
 * templates only and PDF export only.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (['plans', 'subscriptions', 'cvs'] as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->boolean('is_basic')->default(false);
            });
        }
    }

    public function down(): void
    {
        foreach (['plans', 'subscriptions', 'cvs'] as $table) {
            Schema::table($table, function (Blueprint $t) {
                $t->dropColumn('is_basic');
            });
        }
    }
};
