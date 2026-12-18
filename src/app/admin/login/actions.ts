"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(formData: FormData) {
  const parsed = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) redirect("/admin/login/?error=credentials");

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (signInError) redirect("/admin/login/?error=credentials");

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError) {
    await supabase.auth.signOut();
    redirect("/admin/login/?error=verification");
  }

  const userId = claimsData?.claims.sub;
  if (typeof userId !== "string") {
    await supabase.auth.signOut();
    redirect("/admin/login/?error=verification");
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("must_change_password")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    await supabase.auth.signOut();
    redirect("/admin/login/?error=setup");
  }

  if (!profile) {
    await supabase.auth.signOut();
    redirect("/admin/login/?error=unauthorized");
  }

  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: userId,
    action: "login",
    entity_type: "admin_profile",
    entity_id: userId,
  });
  if (logError) {
    await supabase.auth.signOut();
    redirect("/admin/login/?error=setup");
  }

  redirect(
    profile.must_change_password
      ? "/admin/change-password/"
      : "/admin/",
  );
}

export async function requestPasswordReset(formData: FormData) {
  const email = z.string().email().safeParse(formData.get("email"));
  if (!email.success) redirect("/admin/login/?error=reset");

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL is required for password reset links.");
  }

  const redirectTo = new URL(
    "/auth/callback?next=%2Fadmin%2Freset-password",
    siteUrl,
  ).toString();

  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo,
  });

  if (error) redirect("/admin/login/?error=reset");
  redirect("/admin/login/?sent=1");
}
