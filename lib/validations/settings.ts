import { z } from "zod";

const optionalUrlSchema = z
    .string()
    .trim()
    .transform((val) => {
        if (!val || val === "#") return val;
        if (/^www\./i.test(val)) return `https://${val}`;
        return val;
    })
    .refine(
        (val) => {
            if (!val || val === "#") return true;
            try {
                const u = new URL(val);
                return u.protocol === "https:" || u.protocol === "http:";
            } catch {
                return false;
            }
        },
        { message: "Must be a valid http(s) URL or #" }
    )
    .optional();

export const siteSettingsSchema = z.object({
    heroTitle: z.string().min(1, "Hero title is required").max(300).optional(),
    heroSubtitle: z.string().max(1000).optional(),
    marqueeText: z.string().max(500).optional(),
    aboutSkills: z.array(z.string().max(100)).max(20).optional(),
    contactText: z.string().max(1000).optional(),
    githubUrl: optionalUrlSchema,
    linkedinUrl: optionalUrlSchema,
    twitterUrl: optionalUrlSchema,
    displayEmail: z.string().email("Must be a valid email").max(150).optional().or(z.literal("")),
    bioHeadline: z.string().max(150).optional(),
    bioEst: z.string().max(50).optional(),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
