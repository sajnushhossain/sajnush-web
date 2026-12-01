<?php

namespace App\Policies;

use App\Models\PortfolioProfile;
use App\Models\User;

class PortfolioProfilePolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function update(User $user, PortfolioProfile $profile): bool
    {
        return $user->isAdmin();
    }
}
