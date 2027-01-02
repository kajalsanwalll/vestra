
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Readable } from "stream";
import cloudinary from "@/lib/cloudinary";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function POST(request: Request) {
  let uploadedPublicId: string | null = null;

  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        id: true,
        referenceImageUrl: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User profile not found." },
        { status: 404 }
      );
    }

    if (user.referenceImageUrl) {
      return NextResponse.json(
        { error: "Your reference photo has already been uploaded." },
        { status: 409 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("photo");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a photo." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG or WEBP image." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Your photo must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "vestra/reference-photos",
          public_id: user.id,
          overwrite: false,
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Cloudinary upload failed."));
            return;
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      Readable.from(buffer).pipe(uploadStream);
    });

    uploadedPublicId = result.public_id;

    const updatedUser = await prisma.user.update({
      where: { clerkId: userId },
      data: {
        referenceImageUrl: result.secure_url,
        referenceImagePublicId: result.public_id,
      },
      select: {
        referenceImageUrl: true,
      },
    });

    return NextResponse.json({
      message: "Reference photo saved successfully.",
      referenceImageUrl: updatedUser.referenceImageUrl,
    });
  } catch (error) {
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId).catch(() => null);
    }

    console.error("Reference photo upload error:", error);

    return NextResponse.json(
      { error: "Could not upload your reference photo." },
      { status: 500 }
    );
  }
}
