<?php

namespace App\Http\Controllers;

use App\Concerns\PasswordValidationRules;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Fortify;

class GantiPasswordController extends Controller
{
    use PasswordValidationRules;

    public function edit(): Response
    {
        return Inertia::render('auth/ganti-password', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => $this->currentPasswordRules(),
            'password' => [...$this->passwordRules(), 'different:current_password'],
        ]);

        $request->user()->forceFill([
            'password' => $data['password'],
            'wajib_ganti_password' => false,
        ])->save();

        return redirect(Fortify::redirects('login'));
    }
}
