import { auth } from "@/lib/auth";
import { beginPhoneLink } from "@/lib/phone-link";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "Sign in first." }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body.phone !== "string") {
    return Response.json(
      { error: "Enter a valid phone number." },
      { status: 400 },
    );
  }
  const result = await beginPhoneLink(session.user.id, body.phone);
  if ("error" in result) {
    return Response.json(result, { status: 400 });
  }
  return Response.json(result);
}
