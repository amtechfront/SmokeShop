import { NextResponse } from "next/server";
import { createClientAccount } from "@/lib/auth-client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, whatsapp, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nome, email e senha são obrigatórios." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Email inválido." },
        { status: 400 }
      );
    }

    const result = await createClientAccount(
      name.trim(),
      email.trim().toLowerCase(),
      whatsapp?.trim() || "",
      password
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      message: "Conta criada com sucesso.",
    });
  } catch (err) {
    console.error("Erro no cadastro:", err);
    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}
