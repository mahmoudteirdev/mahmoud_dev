import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { revalidatePath, updateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/queries";
import { getAdminSession } from "@/lib/auth-helpers";
import prisma from "@/lib/db";

const f = createUploadthing();

async function requireUploadAdmin(req: Request) {
    let session;
    try {
        session = await getAdminSession(req.headers);
    } catch (e) {
        console.warn("UploadThing session error:", e);
        throw new UploadThingError("Authentication failed. Please log in again.");
    }

    if (!session?.user) {
        throw new UploadThingError("Unauthorized");
    }

    return { userId: session.user.id };
}

export const ourFileRouter = {
    cvUploader: f({
        "application/pdf": { maxFileSize: "8MB", maxFileCount: 1 },
        "application/msword": { maxFileSize: "8MB", maxFileCount: 1 },
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { maxFileSize: "8MB", maxFileCount: 1 },
    })
        .middleware(async ({ req }) => requireUploadAdmin(req))
        .onUploadComplete(async ({ metadata, file }) => {
            const fileUrl = file.ufsUrl ?? file.url;
            await prisma.user.update({
                where: { id: metadata.userId },
                data: { cvUrl: fileUrl, cvName: file.name },
            });

            try {
                updateTag(CACHE_TAGS.USER);
                revalidatePath("/");
            } catch {
                // Non-request callback context fallback
            }

            return { uploadedBy: metadata.userId, url: fileUrl, name: file.name };
        }),

    imageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(async ({ req }) => requireUploadAdmin(req))
        .onUploadComplete(async ({ metadata, file }) => {
            const fileUrl = file.ufsUrl ?? file.url;
            await prisma.user.update({
                where: { id: metadata.userId },
                data: { image: fileUrl },
            });

            try {
                updateTag(CACHE_TAGS.USER);
                revalidatePath("/");
            } catch {
                // Non-request callback context fallback
            }

            return { uploadedBy: metadata.userId, url: fileUrl };
        }),

    projectImageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(async ({ req }) => requireUploadAdmin(req))
        .onUploadComplete(async ({ metadata, file }) => {
            const fileUrl = file.ufsUrl ?? file.url;
            return { uploadedBy: metadata.userId, url: fileUrl };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
