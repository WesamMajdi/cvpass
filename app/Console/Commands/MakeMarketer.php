<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

/** Gives someone the partner dashboard: promotes an existing account, or creates one with a random password. */
class MakeMarketer extends Command
{
    protected $signature = 'cvpass:make-marketer {email} {name?}';

    protected $description = 'Create a marketer account (or turn an existing user into a marketer)';

    public function handle(): int
    {
        $email = strtolower(trim($this->argument('email')));
        $user = User::where('email', $email)->first();
        $password = null;

        if (! $user) {
            $password = Str::password(12, symbols: false);
            $user = new User(['name' => $this->argument('name') ?: Str::before($email, '@'), 'email' => $email, 'password' => $password]);
        }

        if ($user->isAdmin()) {
            $this->error('This user is an admin and already sees the partner dashboard.');

            return self::FAILURE;
        }

        $user->forceFill(['role' => User::ROLE_MARKETER, 'is_active' => true, 'email_verified_at' => $user->email_verified_at ?? now()])->save();

        $this->info("{$user->email} is now a marketer.");
        if ($password) {
            $this->line("Password: {$password}");
        }

        return self::SUCCESS;
    }
}
