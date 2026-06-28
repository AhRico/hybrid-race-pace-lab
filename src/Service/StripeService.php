<?php

namespace App\Service;

use App\Entity\CoachProfile;
use Stripe\Event as StripeEvent;
use Stripe\Stripe;
use Stripe\Checkout\Session;
use Stripe\BillingPortal\Session as PortalSession;
use Stripe\Webhook;

class StripeService
{
    public function __construct(
        private string $secretKey,
        private string $webhookSecret,
        private string $appUrl,
    ) {
        Stripe::setApiKey($this->secretKey);
    }

    public function createCheckoutSession(CoachProfile $coach, string $priceId): string
    {
        $session = Session::create([
            'mode'                => 'subscription',
            'line_items'          => [['price' => $priceId, 'quantity' => 1]],
            'customer_email'      => $coach->getUser()->getEmail(),
            'success_url'         => $this->appUrl . '/coach/dashboard?stripe=success',
            'cancel_url'          => $this->appUrl . '/coach/dashboard?stripe=cancel',
            'subscription_data'   => ['metadata' => ['level' => $coach->getSubscriptionLevel()]],
        ]);

        return $session->url;
    }

    public function createPortalSession(string $customerId): string
    {
        $session = PortalSession::create([
            'customer'   => $customerId,
            'return_url' => $this->appUrl . '/coach/dashboard',
        ]);

        return $session->url;
    }

    public function constructWebhookEvent(string $payload, string $sigHeader): StripeEvent
    {
        return Webhook::constructEvent($payload, $sigHeader, $this->webhookSecret);
    }
}
