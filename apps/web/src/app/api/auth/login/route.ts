import { z } from "zod";

import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  email: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() : ""),
    z.string().min(1, "Email is required").email("Enter a valid email address"),
  ),
  password: z.preprocess(
    (val) => (typeof val === "string" ? val : ""),
    z.string().min(1, "Password is required"),
  ),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json(
      { success: false, error: "Invalid request", message: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    const fieldErrors = flat.fieldErrors;
    const messages: string[] = [
      ...flat.formErrors,
      ...Object.values(fieldErrors).flatMap((msgs) => msgs ?? []),
    ];
    return Response.json(
      {
        success: false,
        error: "Validation failed",
        message: messages[0] ?? "Check your input and try again.",
        fields: fieldErrors,
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });

    const ok = user !== null && user.passwordHash === password;

    if (!ok) {
      return Response.json(
        {
          success: false,
          error: "Unauthorized",
          message: "Invalid email or password.",
        },
        { status: 401 },
      );
    }

    return Response.json({ success: true, userId: user.id }, { status: 200 });
  } catch (e) {
    console.error(e);
    return Response.json(
      {
        success: false,
        error: "Server error",
        message: "Login could not be completed. Please try again later.",
      },
      { status: 500 },
    );
  }
}
