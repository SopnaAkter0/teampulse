-- CHECK constraints for TeamPulse.
-- Prisma can't declare CHECK constraints in schema.prisma, so they live here.
-- They mirror the zod rules in src/app/actions/ so bad data can't get in another way.
-- Prisma leaves constraints it doesn't model alone, so `db:push` keeps them.
--
-- Apply with:  npm run db:checks   (after db:push, or after every new database)
-- Safe to re-run: each constraint is dropped and added again.
-- Fails, changing nothing, if any existing row breaks a rule.

BEGIN;

-- User
ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_name_check";
ALTER TABLE "User" ADD CONSTRAINT "User_name_check"
  CHECK (char_length(btrim("name")) >= 1 AND char_length("name") <= 80);

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_workspace_check";
ALTER TABLE "User" ADD CONSTRAINT "User_workspace_check"
  CHECK (char_length(btrim("workspace")) >= 1 AND char_length("workspace") <= 80);

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_email_lowercase_check";
ALTER TABLE "User" ADD CONSTRAINT "User_email_lowercase_check"
  CHECK ("email" = lower("email"));

-- Project
ALTER TABLE "Project" DROP CONSTRAINT IF EXISTS "Project_name_check";
ALTER TABLE "Project" ADD CONSTRAINT "Project_name_check"
  CHECK (char_length(btrim("name")) >= 1 AND char_length("name") <= 100);

-- Task
ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_name_check";
ALTER TABLE "Task" ADD CONSTRAINT "Task_name_check"
  CHECK (char_length(btrim("name")) >= 1 AND char_length("name") <= 120);

ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_team_check";
ALTER TABLE "Task" ADD CONSTRAINT "Task_team_check"
  CHECK (char_length(btrim("team")) >= 1 AND char_length("team") <= 40);

ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_duration_check";
ALTER TABLE "Task" ADD CONSTRAINT "Task_duration_check"
  CHECK ("duration" BETWEEN 1 AND 1000);

-- Dependency: a task can't depend on itself
ALTER TABLE "Dependency" DROP CONSTRAINT IF EXISTS "Dependency_not_self_check";
ALTER TABLE "Dependency" ADD CONSTRAINT "Dependency_not_self_check"
  CHECK ("predecessorId" <> "successorId");

-- Scenario
ALTER TABLE "Scenario" DROP CONSTRAINT IF EXISTS "Scenario_name_check";
ALTER TABLE "Scenario" ADD CONSTRAINT "Scenario_name_check"
  CHECK (char_length(btrim("name")) >= 1 AND char_length("name") <= 80);

-- ScenarioDelay
ALTER TABLE "ScenarioDelay" DROP CONSTRAINT IF EXISTS "ScenarioDelay_delayDays_check";
ALTER TABLE "ScenarioDelay" ADD CONSTRAINT "ScenarioDelay_delayDays_check"
  CHECK ("delayDays" BETWEEN 1 AND 365);

-- Review
ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_name_check";
ALTER TABLE "Review" ADD CONSTRAINT "Review_name_check"
  CHECK (char_length(btrim("name")) >= 1 AND char_length("name") <= 80);

ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_rating_check";
ALTER TABLE "Review" ADD CONSTRAINT "Review_rating_check"
  CHECK ("rating" BETWEEN 1 AND 5);

ALTER TABLE "Review" DROP CONSTRAINT IF EXISTS "Review_body_check";
ALTER TABLE "Review" ADD CONSTRAINT "Review_body_check"
  CHECK (char_length(btrim("body")) >= 10 AND char_length("body") <= 500);

COMMIT;
