import { mediaBlur } from "@/lib/media-blur";

type GymImage = { src: string; blur: string; alt: string };

/**
 * Marketing photography for the sample gym directory, keyed by gym slug.
 * Replace with real gym photos when live listings are wired up.
 */
export const gymImage: Record<string, GymImage> = {
  "ironhouse-kilimani": {
    src: "/media/training-strength.jpg",
    blur: mediaBlur.trainingStrength,
    alt: "Athlete lifting a barbell in a dark strength gym",
  },
  "pulse-studio-westlands": {
    src: "/media/class-hiit.jpg",
    blur: mediaBlur.classHiit,
    alt: "Group HIIT class training with kettlebells in a dark studio",
  },
  "shanti-yoga-lavington": {
    src: "/media/studio-yoga.jpg",
    blur: mediaBlur.studioYoga,
    alt: "Calm yoga studio with warm afternoon light",
  },
  "coast-fitness-mombasa": {
    src: "/media/hero-gym.jpg",
    blur: mediaBlur.heroGym,
    alt: "Modern gym floor with squat racks and dumbbells",
  },
};

export const fallbackGymImage: GymImage = gymImage["coast-fitness-mombasa"];
