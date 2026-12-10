import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getClientByEmail, clientPasswordMatches, startClientSession } from "@/lib/auth-client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email e senha são obrigatórios." },
        { status: 400 }
      );
    }

    const client = await getClientByEmail(email.trim().toLowerCase());
    if (!client) {
      return NextResponse.json(
        { error: "Email ou senha incorretos." },
        { status: 401 }
      );
    }

    if (!clientPasswordMatches(password, client.password_hash)) {
      return NextResponse.json(
        { error: "Email ou senha incorretos." },
        { status: 401 }
      );
    }

    await startClientSession(client.email);

    return NextResponse.json({
      ok: true,
      message: "Login realizado com sucesso.",
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        whatsapp: client.whatsapp,
      },
    });
  } catch (err) {
    console.error("Erro no login:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
