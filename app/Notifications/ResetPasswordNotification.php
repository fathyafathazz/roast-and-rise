<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends ResetPassword
{
    protected function buildMailMessage($url): MailMessage
    {
        return (new MailMessage)
            ->subject('Atur ulang kata sandi ROAST & RISE')
            ->greeting('Halo!')
            ->line('Kami menerima permintaan untuk mengatur ulang kata sandi akunmu.')
            ->action('Buat kata sandi baru', $url)
            ->line('Tautan ini berlaku '.config('auth.passwords.users.expire', 60).' menit.')
            ->line('Kalau bukan kamu yang meminta, abaikan saja email ini.')
            ->salutation('Salam hangat, ROAST & RISE');
    }
}
