<?php

namespace App\Policies;

use App\Models\PhotoCollection;
use App\Models\User;

class PhotoCollectionPolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, PhotoCollection $collection): bool
    {
        return $collection->is_published || ($user && $user->isAdmin());
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, PhotoCollection $collection): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, PhotoCollection $collection): bool
    {
        return $user->isAdmin();
    }
}
