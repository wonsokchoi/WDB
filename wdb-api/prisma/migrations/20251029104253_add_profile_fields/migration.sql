-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dancerName" TEXT,
ADD COLUMN     "favoriteGenres" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "mainGenre" TEXT,
ADD COLUMN     "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false;
