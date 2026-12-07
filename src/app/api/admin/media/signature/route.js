import { NextResponse } from "next/server";
import { getRequestAdminVerified } from "@/lib/admin/request";
import {
  createUploadSignature,
  getCloudinaryConfigurationIssue,
} from "@/lib/cloudinary/config";

function jsonResponse(body, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET() {
  const admin = await getRequestAdminVerified();
  if (!admin) {
    return jsonResponse({ error: "Please sign in to continue." }, 401);
  }
  if (admin.role !== "admin" && admin.role !== "editor") {
    return jsonResponse({ error: "Dashboard access is required." }, 403);
  }

  const issue = getCloudinaryConfigurationIssue();
  if (issue) {
    return jsonResponse({ error: issue }, 503);
  }

  // Short-lived signed upload parameters: the browser posts the file straight
  // to Cloudinary so large images never pass through this server.
  return jsonResponse(createUploadSignature());
}
