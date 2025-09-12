// Dummy middleware (authentication removed)
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  // No authentication needed - just pass through all requests
  return NextResponse.next({
    request,
  });
}
