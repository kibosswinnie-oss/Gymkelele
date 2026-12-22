export type DemoGym = {
  slug: string;
  name: string;
  area: string;
  city: string;
  summary: string;
  specialities: string[];
  fromPriceKes: number;
  members: number;
  openHours: string;
};

/**
 * Sample directory content, shown until the live gym directory has approved
 * gyms. The live data comes from GET /api/gyms.
 */
export const demoGyms: DemoGym[] = [
  {
    slug: "ironhouse-kilimani",
    name: "IronHouse Strength Club",
    area: "Kilimani",
    city: "Nairobi",
    summary:
      "Strength-first training floor with Olympic lifting platforms, sled track and coached small-group sessions.",
    specialities: ["Strength Training", "Personal Training", "Boxing"],
    fromPriceKes: 3500,
    members: 420,
    openHours: "Mon–Sat · 05:00 – 22:00",
  },
  {
    slug: "pulse-studio-westlands",
    name: "Pulse Studio",
    area: "Westlands",
    city: "Nairobi",
    summary:
      "Boutique class studio running HIIT, spin and mobility blocks every 45 minutes from dawn to late.",
    specialities: ["HIIT", "Spin Class", "Cardio"],
    fromPriceKes: 2900,
    members: 310,
    openHours: "Mon–Sun · 06:00 – 21:00",
  },
  {
    slug: "shanti-yoga-lavington",
    name: "Shanti Yoga House",
    area: "Lavington",
    city: "Nairobi",
    summary:
      "Calm, mat-based studio for vinyasa, restorative yoga and breathwork with small class caps.",
    specialities: ["Yoga", "Mobility"],
    fromPriceKes: 2400,
    members: 180,
    openHours: "Mon–Sat · 06:30 – 20:00",
  },
  {
    slug: "coast-fitness-mombasa",
    name: "Coast Fitness",
    area: "Nyali",
    city: "Mombasa",
    summary:
      "Full-service gym with a functional zone, cardio deck and evening group classes for all levels.",
    specialities: ["Cardio", "Strength Training", "HIIT"],
    fromPriceKes: 2200,
    members: 260,
    openHours: "Mon–Sun · 05:30 – 22:00",
  },
];

/** Clearly labelled sample testimonials, not real customer quotes. */
export const sampleTestimonials = [
  {
    quote:
      "We used to run class bookings on WhatsApp and a paper register. Everything a member needs now lives in one place.",
    role: "Gym owner · Nairobi",
    label: "Sample content",
  },
  {
    quote:
      "Trainers can see exactly who is in their 6pm class, and check-in takes seconds at the door.",
    role: "Studio manager · Westlands",
    label: "Sample content",
  },
  {
    quote:
      "M-Pesa is how our members already pay. Payments and renewals finally line up with the same records.",
    role: "Operations lead · Mombasa",
    label: "Sample content",
  },
];
