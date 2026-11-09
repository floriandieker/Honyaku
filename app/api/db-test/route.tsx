import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const userCount = await prisma.user.count();

    return Response.json({
      success: true,
      message: "Datenbankverbindung erfolgreich!",
      userCount,
    });
  } catch (error) {
    console.error("Datenbankfehler:", error);

    return Response.json(
      {
        success: false,
        message: "Datenbankverbindung fehlgeschlagen.",
      },
      { status: 500 }
    );
  }
}