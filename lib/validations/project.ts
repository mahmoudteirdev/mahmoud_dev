import { z } from "zod";

const httpUrlSchema = z
    .string()
    .trim()
    .refine(
        (val) => {
            if (!val) return true;
            try {
                const u = new URL(val);
                return u.protocol === "https:" || u.protocol === "http:";
            } catch {
                return false;
            }
        },
        { message: "Must be a valid http(s) URL" }
    )
    .optional()
    .or(z.literal(""));

export const projectSchema = z.object({
    title: z.string().min(1, "Title is required").max(100),
    description: z.string().min(1, "Description is required"),
    featured: z.boolean().default(false),
    image: httpUrlSchema,
    liveUrl: httpUrlSchema,
    githubUrl: httpUrlSchema,
    tags: z.array(z.string()).default([]),
    order: z.number().int().default(0),
});

export type ProjectInput = z.infer<typeof projectSchema>;
