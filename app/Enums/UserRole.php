<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Kasir = 'kasir';
    case User = 'user';

    public function isStaff(): bool
    {
        return in_array($this, [self::Admin, self::Kasir], true);
    }
}
