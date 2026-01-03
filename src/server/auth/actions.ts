"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/session";
import { redirect } from "next/navigation";

const SignupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(72)
});

export async function signup(formData: FormData) {
  const parsed = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) throw new Error("Invalid input");

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) throw new Error("Email already in use");

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({ data: { name: parsed.data.name, email: parsed.data.email, passwordHash } });

  await createSession(user.id);
  redirect("/app");
}

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(72)
});

export async function login(formData: FormData) {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) throw new Error("Invalid input");

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) throw new Error("Invalid credentials");

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  await createSession(user.id);
  redirect("/app");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
