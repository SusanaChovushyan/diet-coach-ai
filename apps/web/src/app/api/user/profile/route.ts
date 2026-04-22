import { ActivityLevel, Goal, Prisma, Sex } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  age: z.coerce
    .number()
    .int("Age must be a whole number")
    .min(1, "Age must be at least 1")
    .max(120, "Age must be at most 120"),
  sex: z.nativeEnum(Sex, { message: "sex must be MALE, FEMALE, or OTHER" }),
  height: z.coerce
    .number()
    .int("Height must be a whole number")
    .min(50, "Height must be at least 50 (cm)")
    .max(260, "Height must be at most 260 (cm)"),
  weight: z.coerce
    .number()
    .positive("Weight must be positive")
    .max(500, "Weight must be at most 500 (kg)"),
  goal: z.nativeEnum(Goal, { message: "goal must be LOSE, MAINTAIN, or GAIN" }),
  activityLevel: z.nativeEnum(ActivityLevel, {
    message: "activityLevel must be SEDENTARY, LIGHT, MODERATE, ACTIVE, or VERY_ACTIVE",
  }),
});

export async function PUT(request: Request) {
  const userId = new URL(request.url).searchParams.get("userId")?.trim();
  if (!userId) {
    return Response.json(
      {
        success: false,
        error: "Bad request",
        message: "userId is required in the query string.",
      },
      { status: 400 },
    );
  }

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

  const { age, sex, height, weight, goal, activityLevel } = parsed.data;

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        age,
        sex,
        height,
        weight,
        goal,
        activityLevel,
      },
      select: {
        id: true,
        age: true,
        sex: true,
        height: true,
        weight: true,
        goal: true,
        activityLevel: true,
      },
    });

    return Response.json({ success: true, profile: user }, { status: 200 });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return Response.json(
        { success: false, error: "Not found", message: "No user found for that userId." },
        { status: 404 },
      );
    }
    console.error(e);
    return Response.json(
      {
        success: false,
        error: "Server error",
        message: "Profile could not be updated. Please try again later.",
      },
      { status: 500 },
    );
  }
}
