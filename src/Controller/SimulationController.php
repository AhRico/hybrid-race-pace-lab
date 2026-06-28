<?php

namespace App\Controller;

use App\Entity\Simulation;
use App\Repository\SimulationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_USER')]
#[Route('/simulations')]
class SimulationController extends AbstractController
{
    #[Route('', methods: ['POST'])]
    public function save(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!isset($data['type'], $data['config'], $data['result'])) {
            return $this->json(['error' => 'Invalid payload'], 400);
        }

        $sim = new Simulation();
        $sim->setUser($this->getUser());
        $sim->setType($data['type']);
        $sim->setConfig($data['config']);
        $sim->setResult($data['result']);
        $sim->setNotes($data['notes'] ?? null);

        $em->persist($sim);
        $em->flush();

        return $this->json(['id' => $sim->getId(), 'createdAt' => $sim->getCreatedAt()->format('c')], 201);
    }

    #[Route('', methods: ['GET'])]
    public function list(SimulationRepository $repo): JsonResponse
    {
        $sims = $repo->findBy(['user' => $this->getUser()], ['createdAt' => 'DESC'], 50);

        return $this->json(array_map(fn(Simulation $s) => [
            'id' => $s->getId(),
            'type' => $s->getType(),
            'config' => $s->getConfig(),
            'result' => $s->getResult(),
            'notes' => $s->getNotes(),
            'createdAt' => $s->getCreatedAt()->format('c'),
        ], $sims));
    }
}
