import { z } from "zod";

export const profileSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().email("Valid email is required").max(150),
    bio: z.string().max(5000).optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
