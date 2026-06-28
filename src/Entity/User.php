<?php

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[UniqueEntity(fields: ['email'], message: 'Cet email est déjà utilisé.')]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 180, unique: true)]
    private ?string $email = null;

    #[ORM\Column]
    private array $roles = ['ROLE_USER'];

    #[ORM\Column]
    private ?string $password = null;

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $displayName = null;

    #[ORM\Column(nullable: true)]
    private ?int $age = null;

    #[ORM\Column(type: 'decimal', precision: 5, scale: 2, nullable: true)]
    private ?string $weightKg = null;

    #[ORM\Column(length: 1, nullable: true)]
    private ?string $sex = null;

    #[ORM\Column(length: 20, nullable: true)]
    private ?string $level = null;

    #[ORM\Column(length: 10, nullable: true)]
    private ?string $competitionCat = null;

    #[ORM\Column(length: 20, nullable: true)]
    private ?string $goal = null;

    #[ORM\Column(nullable: true)]
    private ?int $weeklySessions = null;

    #[ORM\Column(type: 'date', nullable: true)]
    private ?\DateTimeInterface $targetRaceDate = null;

    #[ORM\Column(options: ['default' => false])]
    private bool $coachMarketingOptin = false;

    #[ORM\Column(options: ['default' => false])]
    private bool $isVerified = false;

    #[ORM\Column]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\OneToMany(targetEntity: Simulation::class, mappedBy: 'user', cascade: ['remove'])]
    private Collection $simulations;

    #[ORM\OneToOne(targetEntity: CoachProfile::class, mappedBy: 'user', cascade: ['remove'])]
    private ?CoachProfile $coachProfile = null;

    public function __construct()
    {
        $this->simulations = new ArrayCollection();
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int { return $this->id; }
    public function getEmail(): ?string { return $this->email; }
    public function setEmail(string $email): static { $this->email = $email; return $this; }
    public function getUserIdentifier(): string { return (string) $this->email; }
    public function getRoles(): array { $roles = $this->roles; $roles[] = 'ROLE_USER'; return array_unique($roles); }
    public function setRoles(array $roles): static { $this->roles = $roles; return $this; }
    public function getPassword(): ?string { return $this->password; }
    public function setPassword(string $password): static { $this->password = $password; return $this; }
    public function eraseCredentials(): void {}
    public function getDisplayName(): ?string { return $this->displayName; }
    public function setDisplayName(?string $displayName): static { $this->displayName = $displayName; return $this; }
    public function getAge(): ?int { return $this->age; }
    public function setAge(?int $age): static { $this->age = $age; return $this; }
    public function getWeightKg(): ?string { return $this->weightKg; }
    public function setWeightKg(?string $weightKg): static { $this->weightKg = $weightKg; return $this; }
    public function getSex(): ?string { return $this->sex; }
    public function setSex(?string $sex): static { $this->sex = $sex; return $this; }
    public function getLevel(): ?string { return $this->level; }
    public function setLevel(?string $level): static { $this->level = $level; return $this; }
    public function getCompetitionCat(): ?string { return $this->competitionCat; }
    public function setCompetitionCat(?string $cat): static { $this->competitionCat = $cat; return $this; }
    public function getGoal(): ?string { return $this->goal; }
    public function setGoal(?string $goal): static { $this->goal = $goal; return $this; }
    public function getWeeklySessions(): ?int { return $this->weeklySessions; }
    public function setWeeklySessions(?int $v): static { $this->weeklySessions = $v; return $this; }
    public function getTargetRaceDate(): ?\DateTimeInterface { return $this->targetRaceDate; }
    public function setTargetRaceDate(?\DateTimeInterface $d): static { $this->targetRaceDate = $d; return $this; }
    public function isCoachMarketingOptin(): bool { return $this->coachMarketingOptin; }
    public function setCoachMarketingOptin(bool $v): static { $this->coachMarketingOptin = $v; return $this; }
    public function isVerified(): bool { return $this->isVerified; }
    public function setIsVerified(bool $v): static { $this->isVerified = $v; return $this; }
    public function getCreatedAt(): ?\DateTimeImmutable { return $this->createdAt; }
    public function getSimulations(): Collection { return $this->simulations; }
    public function getCoachProfile(): ?CoachProfile { return $this->coachProfile; }
}
