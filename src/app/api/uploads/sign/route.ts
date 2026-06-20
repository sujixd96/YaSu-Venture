import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCloudinary } from "@/lib/cloudinary";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cloud = getCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "yasu-crm";
  const signature = cloud.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!
  );
  return NextResponse.json({
    timestamp, folder, signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}
