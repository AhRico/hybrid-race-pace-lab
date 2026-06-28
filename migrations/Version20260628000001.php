<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260628000001 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Initial schema — User, Simulation, CoachProfile, CoachRating';
    }

    public function up(Schema $schema): void
    {
        $this->addSql(<<<'SQL'
            CREATE TABLE "user" (
                id SERIAL NOT NULL,
                email VARCHAR(180) NOT NULL,
                roles JSON NOT NULL,
                password VARCHAR(255) NOT NULL,
                display_name VARCHAR(100) DEFAULT NULL,
                age INT DEFAULT NULL,
                weight_kg NUMERIC(5,2) DEFAULT NULL,
                sex VARCHAR(1) DEFAULT NULL,
                level VARCHAR(20) DEFAULT NULL,
                competition_cat VARCHAR(10) DEFAULT NULL,
                goal VARCHAR(20) DEFAULT NULL,
                weekly_sessions INT DEFAULT NULL,
                target_race_date DATE DEFAULT NULL,
                coach_marketing_optin BOOLEAN NOT NULL DEFAULT FALSE,
                is_verified BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX UNIQ_8D93D649E7927C74 ON "user" (email)');
        $this->addSql('COMMENT ON COLUMN "user".created_at IS \'(DC2Type:datetime_immutable)\'');

        $this->addSql(<<<'SQL'
            CREATE TABLE simulation (
                id SERIAL NOT NULL,
                user_id INT NOT NULL,
                type VARCHAR(30) NOT NULL,
                config JSON NOT NULL,
                result JSON NOT NULL,
                notes TEXT DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('COMMENT ON COLUMN simulation.created_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('ALTER TABLE simulation ADD CONSTRAINT FK_A6B7786FA76ED395 FOREIGN KEY (user_id) REFERENCES "user" (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('CREATE INDEX IDX_A6B7786FA76ED395 ON simulation (user_id)');

        $this->addSql(<<<'SQL'
            CREATE TABLE coach_profile (
                id SERIAL NOT NULL,
                user_id INT NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                bio TEXT DEFAULT NULL,
                photo_filename VARCHAR(255) DEFAULT NULL,
                specialities TEXT DEFAULT NULL,
                location_city VARCHAR(100) DEFAULT NULL,
                location_dept VARCHAR(3) DEFAULT NULL,
                online_coaching BOOLEAN NOT NULL DEFAULT FALSE,
                contact_email VARCHAR(180) DEFAULT NULL,
                contact_instagram VARCHAR(100) DEFAULT NULL,
                price_range VARCHAR(50) DEFAULT NULL,
                subscription_level VARCHAR(20) DEFAULT NULL,
                subscription_discount_eur INT NOT NULL DEFAULT 0,
                stripe_customer_id VARCHAR(255) DEFAULT NULL,
                stripe_subscription_id VARCHAR(255) DEFAULT NULL,
                rating_avg NUMERIC(3,2) DEFAULT NULL,
                rating_count INT NOT NULL DEFAULT 0,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('CREATE UNIQUE INDEX UNIQ_6AEF82B7A76ED395 ON coach_profile (user_id)');
        $this->addSql('ALTER TABLE coach_profile ADD CONSTRAINT FK_6AEF82B7A76ED395 FOREIGN KEY (user_id) REFERENCES "user" (id) NOT DEFERRABLE INITIALLY IMMEDIATE');

        $this->addSql(<<<'SQL'
            CREATE TABLE coach_rating (
                id SERIAL NOT NULL,
                coach_id INT NOT NULL,
                member_id INT NOT NULL,
                rating INT NOT NULL DEFAULT 5,
                comment TEXT DEFAULT NULL,
                created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL,
                PRIMARY KEY(id)
            )
        SQL);
        $this->addSql('COMMENT ON COLUMN coach_rating.created_at IS \'(DC2Type:datetime_immutable)\'');
        $this->addSql('ALTER TABLE coach_rating ADD CONSTRAINT FK_8E4960743C105691 FOREIGN KEY (coach_id) REFERENCES coach_profile (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE coach_rating ADD CONSTRAINT FK_8E4960747597D3FE FOREIGN KEY (member_id) REFERENCES "user" (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('CREATE INDEX IDX_8E4960743C105691 ON coach_rating (coach_id)');
        $this->addSql('CREATE INDEX IDX_8E4960747597D3FE ON coach_rating (member_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE coach_rating DROP CONSTRAINT FK_8E4960743C105691');
        $this->addSql('ALTER TABLE coach_rating DROP CONSTRAINT FK_8E4960747597D3FE');
        $this->addSql('ALTER TABLE simulation DROP CONSTRAINT FK_A6B7786FA76ED395');
        $this->addSql('ALTER TABLE coach_profile DROP CONSTRAINT FK_6AEF82B7A76ED395');
        $this->addSql('DROP TABLE coach_rating');
        $this->addSql('DROP TABLE simulation');
        $this->addSql('DROP TABLE coach_profile');
        $this->addSql('DROP TABLE "user"');
    }
}
