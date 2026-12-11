<?php

namespace App\Policies;

use App\Models\SupportTicket;
use App\Models\User;

class SupportTicketPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('tickets.view');
    }

    public function view(User $user, SupportTicket $ticket): bool
    {
        if ($user->hasAnyRole(['admin', 'support', 'finance'])) {
            return true;
        }

        return $ticket->client_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->can('tickets.create');
    }

    public function update(User $user, SupportTicket $ticket): bool
    {
        if ($user->can('tickets.update') && $user->hasRole('admin')) {
            return true;
        }

        if ($user->hasAnyRole(['admin', 'support'])) {
            return true;
        }

        return $ticket->client_id === $user->id;
    }

    public function reply(User $user, SupportTicket $ticket): bool
    {
        if ($ticket->status === 'closed') {
            return false;
        }

        return $this->update($user, $ticket);
    }

    public function delete(User $user, SupportTicket $ticket): bool
    {
        return $user->can('tickets.delete') && $user->hasRole('admin');
    }
}
