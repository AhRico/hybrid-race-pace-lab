<?php

namespace App\Entity;

use App\Repository\CoachProfileRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: CoachProfileRepository::class)]
class CoachProfile
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(targetEntity: User::class, inversedBy: 'coachProfile')]
    #[ORM\JoinColumn(nullable: false)]
    private ?User $user = null;

    #[ORM\Column(length: 20, options: ['default' => 'pending'])]
    private string $status = 'pending';

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $bio = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $photoFilename = null;

    #[ORM\Column(type: 'simple_array', nullable: true)]
    private array $specialities = [];

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $locationCity = null;

    #[ORM\Column(length: 3, nullable: true)]
    private ?string $locationDept = null;

    #[ORM\Column(options: ['default' => false])]
    private bool $onlineCoaching = false;

    #[ORM\Column(length: 180, nullable: true)]
    private ?string $contactEmail = null;

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $contactInstagram = null;

    #[ORM\Column(length: 50, nullable: true)]
    private ?string $priceRange = null;

    #[ORM\Column(length: 20, nullable: true)]
    private ?string $subscriptionLevel = null;

    #[ORM\Column(options: ['default' => 0])]
    private int $subscriptionDiscountEur = 0;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $stripeCustomerId = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $stripeSubscriptionId = null;

    #[ORM\Column(type: 'decimal', precision: 3, scale: 2, nullable: true)]
    private ?string $ratingAvg = null;

    #[ORM\Column(options: ['default' => 0])]
    private int $ratingCount = 0;

    #[ORM\OneToMany(targetEntity: CoachRating::class, mappedBy: 'coach', cascade: ['remove'])]
    private Collection $ratings;

    public function __construct()
    {
        $this->ratings = new ArrayCollection();
    }

    public function getId(): ?int { return $this->id; }
    public function getUser(): ?User { return $this->user; }
    public function setUser(?User $user): static { $this->user = $user; return $this; }
    public function getStatus(): string { return $this->status; }
    public function setStatus(string $status): static { $this->status = $status; return $this; }
    public function getBio(): ?string { return $this->bio; }
    public function setBio(?string $bio): static { $this->bio = $bio; return $this; }
    public function getPhotoFilename(): ?string { return $this->photoFilename; }
    public function setPhotoFilename(?string $f): static { $this->photoFilename = $f; return $this; }
    public function getSpecialities(): array { return $this->specialities; }
    public function setSpecialities(array $s): static { $this->specialities = $s; return $this; }
    public function getLocationCity(): ?string { return $this->locationCity; }
    public function setLocationCity(?string $v): static { $this->locationCity = $v; return $this; }
    public function getLocationDept(): ?string { return $this->locationDept; }
    public function setLocationDept(?string $v): static { $this->locationDept = $v; return $this; }
    public function isOnlineCoaching(): bool { return $this->onlineCoaching; }
    public function setOnlineCoaching(bool $v): static { $this->onlineCoaching = $v; return $this; }
    public function getContactEmail(): ?string { return $this->contactEmail; }
    public function setContactEmail(?string $v): static { $this->contactEmail = $v; return $this; }
    public function getContactInstagram(): ?string { return $this->contactInstagram; }
    public function setContactInstagram(?string $v): static { $this->contactInstagram = $v; return $this; }
    public function getPriceRange(): ?string { return $this->priceRange; }
    public function setPriceRange(?string $v): static { $this->priceRange = $v; return $this; }
    public function getSubscriptionLevel(): ?string { return $this->subscriptionLevel; }
    public function setSubscriptionLevel(?string $v): static { $this->subscriptionLevel = $v; return $this; }
    public function getSubscriptionDiscountEur(): int { return $this->subscriptionDiscountEur; }
    public function setSubscriptionDiscountEur(int $v): static { $this->subscriptionDiscountEur = $v; return $this; }
    public function getStripeCustomerId(): ?string { return $this->stripeCustomerId; }
    public function setStripeCustomerId(?string $v): static { $this->stripeCustomerId = $v; return $this; }
    public function getStripeSubscriptionId(): ?string { return $this->stripeSubscriptionId; }
    public function setStripeSubscriptionId(?string $v): static { $this->stripeSubscriptionId = $v; return $this; }
    public function getRatingAvg(): ?string { return $this->ratingAvg; }
    public function setRatingAvg(?string $v): static { $this->ratingAvg = $v; return $this; }
    public function getRatingCount(): int { return $this->ratingCount; }
    public function setRatingCount(int $v): static { $this->ratingCount = $v; return $this; }
    public function getRatings(): Collection { return $this->ratings; }
}
