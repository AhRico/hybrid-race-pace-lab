<?php

namespace App\Form;

use App\Entity\User;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\DateType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\NumberType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

class ProfileFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('displayName', TextType::class, ['label' => 'Prénom / Pseudo', 'required' => false])
            ->add('age', IntegerType::class, ['label' => 'Âge', 'required' => false])
            ->add('weightKg', NumberType::class, ['label' => 'Poids (kg)', 'required' => false, 'scale' => 1])
            ->add('sex', ChoiceType::class, [
                'label' => 'Sexe',
                'required' => false,
                'choices' => ['Homme' => 'm', 'Femme' => 'f'],
                'placeholder' => 'Non renseigné',
            ])
            ->add('level', ChoiceType::class, [
                'label' => 'Niveau',
                'required' => false,
                'choices' => ['Débutant' => 'beginner', 'Intermédiaire' => 'intermediate', 'Avancé' => 'advanced', 'Élite' => 'elite'],
                'placeholder' => 'Non renseigné',
            ])
            ->add('competitionCat', ChoiceType::class, [
                'label' => 'Catégorie de compétition',
                'required' => false,
                'choices' => [
                    'Femme Scaled (Open)' => 'fSc',
                    'Homme Scaled (Open)' => 'mSc',
                    'Femme RX (Pro)'      => 'fRx',
                    'Homme RX (Pro)'      => 'mRx',
                    'Mixte Scaled (Open)' => 'mxSc',
                    'Mixte RX (Pro)'      => 'mxRx',
                ],
                'placeholder' => 'Non renseigné',
            ])
            ->add('goal', ChoiceType::class, [
                'label' => 'Objectif',
                'required' => false,
                'choices' => [
                    'Découverte'  => 'discovery',
                    'Finisher'    => 'finisher',
                    'Performance' => 'performance',
                    'Podium'      => 'podium',
                ],
                'placeholder' => 'Non renseigné',
            ])
            ->add('weeklySessions', IntegerType::class, ['label' => 'Séances / semaine', 'required' => false])
            ->add('targetRaceDate', DateType::class, [
                'label' => 'Date cible de compétition',
                'required' => false,
                'widget' => 'single_text',
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults(['data_class' => User::class]);
    }
}
