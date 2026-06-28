<?php

namespace App\Controller;

use App\Repository\CoachProfileRepository;
use App\Service\AdviceEngine;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class PublicController extends AbstractController
{
    public function __construct(private AdviceEngine $adviceEngine) {}

    #[Route('/', name: 'app_home')]
    public function home(): Response
    {
        return $this->redirectToRoute('app_tool_hybrid');
    }

    #[Route('/tools/hybrid', name: 'app_tool_hybrid')]
    public function hybrid(): Response
    {
        $advice = $this->getUser() ? $this->adviceEngine->analyze($this->getUser()) : null;
        return $this->render('tools/hybrid.html.twig', ['advice' => $advice]);
    }

    #[Route('/tools/running', name: 'app_tool_running')]
    public function running(): Response
    {
        return $this->render('tools/running.html.twig');
    }

    #[Route('/tools/converter', name: 'app_tool_converter')]
    public function converter(): Response
    {
        return $this->render('tools/converter.html.twig');
    }

    #[Route('/tools/strategy', name: 'app_tool_strategy')]
    public function strategy(): Response
    {
        return $this->render('tools/strategy.html.twig');
    }

    #[Route('/tools/nutrition', name: 'app_tool_nutrition')]
    public function nutrition(): Response
    {
        return $this->render('tools/nutrition.html.twig');
    }

    #[Route('/coaches', name: 'app_coaches')]
    public function coaches(CoachProfileRepository $repo): Response
    {
        return $this->render('coaches/index.html.twig', ['coaches' => $repo->findActive()]);
    }

    #[Route('/coaches/{id}', name: 'app_coach_show')]
    public function coachShow(int $id, CoachProfileRepository $repo): Response
    {
        $coach = $repo->find($id);
        if (!$coach || $coach->getStatus() !== 'active') {
            throw $this->createNotFoundException();
        }
        return $this->render('coaches/show.html.twig', ['coach' => $coach]);
    }
}
