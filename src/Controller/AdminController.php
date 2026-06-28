<?php

namespace App\Controller;

use App\Entity\CoachProfile;
use App\Repository\CoachProfileRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
#[Route('/admin')]
class AdminController extends AbstractController
{
    #[Route('/coaches', name: 'app_admin_coaches')]
    public function coaches(CoachProfileRepository $repo): Response
    {
        return $this->render('admin/coaches.html.twig', [
            'pending' => $repo->findBy(['status' => 'pending']),
            'active'  => $repo->findBy(['status' => 'active']),
        ]);
    }

    #[Route('/coaches/{id}/approve', name: 'app_admin_coach_approve', methods: ['POST'])]
    public function approveCoach(int $id, CoachProfileRepository $repo, EntityManagerInterface $em, Request $request): Response
    {
        if (!$this->isCsrfTokenValid('approve-coach', $request->getPayload()->getString('_token'))) {
            throw $this->createAccessDeniedException();
        }

        $profile = $repo->findOrFail($id);
        $profile->setStatus('active');

        $user = $profile->getUser();
        $roles = $user->getRoles();
        $roles[] = 'ROLE_COACH';
        $user->setRoles(array_unique($roles));

        $em->flush();

        $this->addFlash('success', 'Coach approuvé.');
        return $this->redirectToRoute('app_admin_coaches');
    }
}
