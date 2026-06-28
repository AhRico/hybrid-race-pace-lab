<?php

namespace App\Controller;

use App\Entity\CoachProfile;
use App\Form\CoachProfileFormType;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/coach')]
class CoachController extends AbstractController
{
    #[Route('/apply', name: 'app_coach_apply')]
    #[IsGranted('ROLE_USER')]
    public function apply(Request $request, EntityManagerInterface $em): Response
    {
        $user = $this->getUser();

        if ($user->getCoachProfile()) {
            $this->addFlash('info', 'Vous avez déjà une candidature en cours.');
            return $this->redirectToRoute('app_coach_dashboard');
        }

        $profile = new CoachProfile();
        $profile->setUser($user);
        $form = $this->createForm(CoachProfileFormType::class, $profile);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $em->persist($profile);
            $em->flush();
            $this->addFlash('success', 'Candidature envoyée. Nous l\'examinerons prochainement.');
            return $this->redirectToRoute('app_home');
        }

        return $this->render('coach/apply.html.twig', ['form' => $form]);
    }

    #[Route('/dashboard', name: 'app_coach_dashboard')]
    #[IsGranted('ROLE_COACH')]
    public function dashboard(): Response
    {
        $profile = $this->getUser()->getCoachProfile();
        return $this->render('coach/dashboard.html.twig', ['profile' => $profile]);
    }

    #[Route('/profile/edit', name: 'app_coach_profile_edit')]
    #[IsGranted('ROLE_COACH')]
    public function editProfile(Request $request, EntityManagerInterface $em): Response
    {
        $profile = $this->getUser()->getCoachProfile();
        $form = $this->createForm(CoachProfileFormType::class, $profile);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $em->flush();
            $this->addFlash('success', 'Profil coach mis à jour.');
            return $this->redirectToRoute('app_coach_dashboard');
        }

        return $this->render('coach/edit.html.twig', ['form' => $form]);
    }
}
