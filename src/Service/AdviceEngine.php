<?php

namespace App\Service;

use App\Entity\User;

class AdviceEngine
{
    public function analyze(User $user): array
    {
        $age = $user->getAge() ?? 30;
        $weight = (float) ($user->getWeightKg() ?? 70);
        $level = $user->getLevel() ?? 'beginner';
        $sex = $user->getSex() ?? 'm';
        $goal = $user->getGoal() ?? 'finisher';
        $sessions = $user->getWeeklySessions() ?? 3;

        // Base pace from level + sex
        $basePaceSec = match ($level) {
            'elite'        => $sex === 'f' ? 270 : 240,
            'advanced'     => $sex === 'f' ? 315 : 280,
            'intermediate' => $sex === 'f' ? 375 : 330,
            default        => $sex === 'f' ? 450 : 390,
        };

        // Adjust for goal
        if ($goal === 'performance' || $goal === 'podium') {
            $basePaceSec = (int) round($basePaceSec * 0.95);
        }

        $m = (int) floor($basePaceSec / 60);
        $s = $basePaceSec % 60;
        $targetPace = sprintf('%d:%02d', $m, $s);

        // Build advice list
        $adviceList = [];

        if ($age > 40) {
            $adviceList[] = [
                'type' => 'recovery',
                'msg'  => 'À partir de 40 ans, la récupération est primordiale. Planifie au moins 48h entre deux séances intenses.',
                'color' => '#FFB84D',
            ];
        }

        if ($goal === 'podium') {
            $adviceList[] = [
                'type' => 'vo2max',
                'msg'  => 'Objectif podium : intègre 1 séance VO2max / semaine (intervalles 30-30 ou 1 km répétés).',
                'color' => '#FF5C6A',
            ];
        }

        $bmi = $weight / (1.70 * 1.70);
        if ($bmi > 27) {
            $adviceList[] = [
                'type' => 'load',
                'msg'  => 'Adapte les charges aux stations selon ton poids — ne sacrifie pas la technique pour suivre les standards RX.',
                'color' => '#4DA6FF',
            ];
        }

        if ($sessions < 3) {
            $adviceList[] = [
                'type' => 'conservative',
                'msg'  => 'Avec moins de 3 séances / semaine, fixe des objectifs conservateurs et mise sur la régularité avant la performance.',
                'color' => '#00E5A0',
            ];
        }

        // Preset suggestion
        $preset = match (true) {
            $level === 'elite' || ($level === 'advanced' && $goal === 'podium') => 'sub1h',
            $level === 'advanced' => 'avance',
            $level === 'intermediate' => 'intermediaire',
            default => 'debutant',
        };

        return [
            'targetPaceFormatted' => $targetPace,
            'adviceList'          => $adviceList,
            'preset'              => $preset,
        ];
    }
}
