<?php

namespace App\Mail;

use App\Models\TpeDelivery;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DeliveryNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public TpeDelivery $delivery;
    public string $confirmationUrl;

    public function __construct(TpeDelivery $delivery)
    {
        $this->delivery = $delivery;
        $this->confirmationUrl = url("/formulaire/{$delivery->token}");
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Confirmation de Livraison — {$this->delivery->code_sap}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.delivery-notification',
        );
    }
}
