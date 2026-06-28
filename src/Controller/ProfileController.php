<?php

namespace App\Controller;

use App\Form\ProfileFormType;
use App\Repository\SimulationRepository;
use App\Service\AdviceEngine;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_USER')]
#[Route('/profile')]
class ProfileController extends AbstractController
{
    #[Route('', name: 'app_profile_dashboard')]
    public function dashboard(SimulationRepository $repo, AdviceEngine $engine): Response
    {
        $user = $this->getUser();
        $simulations = $repo->findBy(['user' => $user], ['createdAt' => 'DESC'], 10);
        $advice = $engine->analyze($user);

        return $this->render('profile/dashboard.html.twig', [
            'simulations' => $simulations,
            'advice' => $advice,
        ]);
    }

    #[Route('/edit', name: 'app_profile_edit')]
    public function edit(Request $request, EntityManagerInterface $em): Response
    {
        $user = $this->getUser();
        $form = $this->createForm(ProfileFormType::class, $user);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $em->flush();
            $this->addFlash('success', 'Profil mis à jour.');
            return $this->redirectToRoute('app_profile_dashboard');
        }

        return $this->render('profile/edit.html.twig', ['form' => $form]);
    }
}
