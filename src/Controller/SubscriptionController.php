<?php

namespace App\Controller;

use App\Entity\CoachProfile;
use App\Service\StripeService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/coach')]
class SubscriptionController extends AbstractController
{
    private const PRICE_MAP = [
        'starter' => 'STRIPE_PRICE_STARTER',
        'pro'     => 'STRIPE_PRICE_PRO',
        'elite'   => 'STRIPE_PRICE_ELITE',
    ];

    #[Route('/subscribe/{level}', name: 'app_coach_subscribe')]
    #[IsGranted('ROLE_COACH')]
    public function subscribe(string $level, StripeService $stripe): Response
    {
        if (!isset(self::PRICE_MAP[$level])) {
            throw $this->createNotFoundException();
        }

        $priceId = $_ENV[self::PRICE_MAP[$level]] ?? '';
        $profile = $this->getUser()->getCoachProfile();
        $url = $stripe->createCheckoutSession($profile, $priceId);

        return $this->redirect($url);
    }

    #[Route('/billing-portal', name: 'app_coach_billing_portal')]
    #[IsGranted('ROLE_COACH')]
    public function billingPortal(StripeService $stripe): Response
    {
        $profile = $this->getUser()->getCoachProfile();
        if (!$profile->getStripeCustomerId()) {
            $this->addFlash('error', 'Aucun abonnement actif.');
            return $this->redirectToRoute('app_coach_dashboard');
        }

        $url = $stripe->createPortalSession($profile->getStripeCustomerId());
        return $this->redirect($url);
    }

    #[Route('/stripe/webhook', name: 'app_stripe_webhook', methods: ['POST'])]
    public function webhook(Request $request, StripeService $stripe, EntityManagerInterface $em): Response
    {
        $payload = $request->getContent();
        $sig = $request->headers->get('Stripe-Signature', '');

        try {
            $event = $stripe->constructWebhookEvent($payload, $sig);
        } catch (\Exception) {
            return new Response('Webhook error', 400);
        }

        $data = $event->data->object;
        $repo = $em->getRepository(CoachProfile::class);
        $profile = $repo->findOneBy(['stripeSubscriptionId' => $data->id])
            ?? $repo->findOneBy(['stripeCustomerId' => $data->customer]);

        if (!$profile) {
            return new Response('ok');
        }

        match ($event->type) {
            'customer.subscription.created', 'customer.subscription.updated' => (function () use ($profile, $data, $em) {
                $profile->setStripeSubscriptionId($data->id);
                $profile->setStripeCustomerId($data->customer);
                $profile->setStatus('active');
                $profile->setSubscriptionLevel($data->metadata->level ?? null);
                $em->flush();
            })(),
            'customer.subscription.deleted' => (function () use ($profile, $em) {
                $profile->setStatus('suspended');
                $em->flush();
            })(),
            default => null,
        };

        return new Response('ok');
    }
}
