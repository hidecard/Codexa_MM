<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Fortify\PasswordValidationRules;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Staff invitation acceptance. Reached only through the temporary signed
 * link emailed by StaffController::invite; the 'signed' middleware on the
 * routes verifies the signature and expiry, and the single-use token in
 * the link is checked against its stored hash (M4) so the link cannot be
 * replayed after the password has been set.
 */
class InviteAcceptController extends Controller
{
    use PasswordValidationRules;

    public function create(Request $request, User $user): Response|RedirectResponse
    {
        if (! $this->tokenIsValid($request, $user)) {
            return $this->invalidLink();
        }

        return Inertia::render('Auth/AcceptInvite', [
            'name' => $user->name,
            'email' => $user->email,
            // The form must POST back to this same signed URL so the
            // 'signed' middleware on the POST route still passes.
            'acceptUrl' => $request->fullUrl(),
        ]);
    }

    public function store(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'password' => $this->passwordRules(),
        ]);

        // Lock the row so two concurrent submissions of the same link
        // cannot both set the password.
        $accepted = DB::transaction(function () use ($request, $user) {
            $locked = User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();

            if (! $this->tokenIsValid($request, $locked)) {
                return false;
            }

            $locked->forceFill([
                'password' => Hash::make($request->input('password')),
                'invite_token_hash' => null,
                'invite_accepted_at' => now(),
            ])->save();

            return true;
        });

        if (! $accepted) {
            return $this->invalidLink();
        }

        return redirect()->route('login')
            ->with('status', 'Your password has been set. You can now sign in.');
    }

    private function tokenIsValid(Request $request, User $user): bool
    {
        $token = (string) $request->query('token', '');

        return $token !== ''
            && $user->invite_accepted_at === null
            && $user->invite_token_hash !== null
            && hash_equals($user->invite_token_hash, hash('sha256', $token));
    }

    private function invalidLink(): RedirectResponse
    {
        return redirect()->route('login')
            ->with('status', 'This invitation link is invalid or has already been used. Ask an administrator to send a new invitation.');
    }
}
