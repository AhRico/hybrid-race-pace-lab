<?php

namespace App\Form;

use App\Entity\CoachProfile;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;

class CoachProfileFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('bio', TextareaType::class, ['label' => 'Bio', 'required' => false, 'attr' => ['rows' => 4]])
            ->add('locationCity', TextType::class, ['label' => 'Ville', 'required' => false])
            ->add('locationDept', TextType::class, ['label' => 'Département (ex : 69)', 'required' => false])
            ->add('onlineCoaching', CheckboxType::class, ['label' => 'Coaching en ligne disponible', 'required' => false])
            ->add('contactEmail', TextType::class, ['label' => 'Email de contact', 'required' => false])
            ->add('contactInstagram', TextType::class, ['label' => 'Instagram (@...)', 'required' => false])
            ->add('priceRange', TextType::class, ['label' => 'Tarifs (ex : 60-80€/h)', 'required' => false])
            ->add('specialities', ChoiceType::class, [
                'label' => 'Spécialités',
                'required' => false,
                'multiple' => true,
                'expanded' => true,
                'choices' => [
                    'RX / Pro'              => 'rx',
                    'Scaled / Open'         => 'scaled',
                    'Débutants'             => 'beginner',
                    'Prépa compétition'     => 'competition',
                    'Course à pied'         => 'running',
                    'Force fonctionnelle'   => 'strength',
                ],
                'mapped' => false,
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults(['data_class' => CoachProfile::class]);
    }
}
