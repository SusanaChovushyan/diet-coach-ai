import { Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  email: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() : ""),
    z.string().min(1, "Email is required").email("Enter a valid email address"),
  ),
  password: z.preprocess(
    (val) => (typeof val === "string" ? val : ""),
    z.string().min(6, "Password must be at least 6 characters"),
  ),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request", message: "Request body must be valid JSON." },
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
        error: "Validation failed",
        message: messages[0] ?? "Check your input and try again.",
        fields: fieldErrors,
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: parsed.data.password,
      },
    });

    return Response.json({ userId: user.id }, { status: 201 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return Response.json(
        {
          error: "Conflict",
          message: "An account with this email already exists.",
        },
        { status: 409 },
      );
    }
    console.error(e);
    return Response.json(
      {
        error: "Server error",
        message: "Registration could not be completed. Please try again later.",
      },
      { status: 500 },
    );
  }
}
