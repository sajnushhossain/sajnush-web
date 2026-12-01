<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreateAdminCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'admin:create
                            {--name= : Full name of the administrator}
                            {--email= : Unique email address of the administrator}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Interactively provision a new authorized administrator with secure hashed credentials.';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('────────────────────────────────────────────────────────────');
        $this->info('  SAJNUSH PORTFOLIO — SECURE ADMINISTRATOR PROVISIONING     ');
        $this->info('────────────────────────────────────────────────────────────');

        // Name
        $name = (string) ($this->option('name') ?: $this->ask('Administrator Full Name'));
        $nameValidator = Validator::make(['name' => $name], [
            'name' => ['required', 'string', 'max:255'],
        ]);

        if ($nameValidator->fails()) {
            $this->error($nameValidator->errors()->first('name'));

            return self::FAILURE;
        }

        // Email
        $email = (string) ($this->option('email') ?: $this->ask('Administrator Email Address'));
        $emailValidator = Validator::make(['email' => $email], [
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
        ]);

        if ($emailValidator->fails()) {
            $this->error($emailValidator->errors()->first('email'));

            return self::FAILURE;
        }

        // Password (interactive hidden input)
        $password = (string) $this->secret('Administrator Password (hidden, min 10 characters)');
        $passwordConfirmation = (string) $this->secret('Confirm Administrator Password');

        if ($password !== $passwordConfirmation) {
            $this->error('Password confirmation does not match.');

            return self::FAILURE;
        }

        $passwordValidator = Validator::make(['password' => $password], [
            'password' => ['required', 'string', Password::min(10)],
        ]);

        if ($passwordValidator->fails()) {
            $this->error($passwordValidator->errors()->first('password'));

            return self::FAILURE;
        }

        // Create secure administrator
        $user = User::create([
            'name' => $name,
            'email' => strtolower(trim($email)),
            'password' => Hash::make($password),
            'is_admin' => true,
        ]);

        $user->markEmailAsVerified();

        $this->newLine();
        $this->info("✓ Administrator [{$user->email}] successfully created.");
        $this->info('✓ Role: Administrator (is_admin = true).');
        $this->info('✓ Password hashed securely using Argon2id/Bcrypt.');
        $this->info('✓ Access Portal: /admin/login');
        $this->newLine();

        return self::SUCCESS;
    }
}
