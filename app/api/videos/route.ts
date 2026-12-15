import { NextResponse } from "next/server";
import { getHomepageData } from "../../../lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getHomepageData();
    const defaultRamp = {
      video_1: {
        url: "/ramp_video_1.mp4",
        eyebrow: "THE RAMP",
        title: "Couture in motion.",
        is_visible: true,
      },
      video_2: {
        url: "/ramp_video_2.mp4",
        eyebrow: "SECOND LOOK",
        title: "The runway, again.",
        is_visible: true,
      },
    };

    const videos = data.ramp_videos || defaultRamp;
    return NextResponse.json({ success: true, videos });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch homepage videos";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
