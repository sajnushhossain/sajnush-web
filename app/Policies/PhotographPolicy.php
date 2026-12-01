<?php

namespace App\Policies;

use App\Models\Photograph;
use App\Models\User;

class PhotographPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Photograph $photo): bool
    {
        return $photo->is_published || ($user && $user->isAdmin());
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, ?Photograph $photo = null): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, ?Photograph $photo = null): bool
    {
        return $user->isAdmin();
    }
}
