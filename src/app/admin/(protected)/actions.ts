"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;
  if (typeof userId === "string") {
    const { error: logError } = await supabase.from("activity_logs").insert({
      actor_id: userId,
      action: "logout",
      entity_type: "admin_profile",
      entity_id: userId,
    });
    if (logError) console.error(`Could not log administrator logout: ${logError.message}`);
  }
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  revalidatePath("/admin", "layout");
  redirect("/admin/login/");
}

export async function saveAdminProfile(formData: FormData) {
  const profile = await requireAdmin({ allowPasswordChange: true });
  const displayName = z.string().trim().min(1).max(120).safeParse(formData.get("display_name"));
  const username = z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9._-]{2,39}$/)
    .safeParse(formData.get("username"));

  if (!displayName.success || !username.success) {
    redirect("/admin/account/?error=invalid");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("admin_profiles")
    .update({ display_name: displayName.data, username: username.data })
    .eq("user_id", profile.user_id);
  if (error) redirect("/admin/account/?error=save");

  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: "admin_profile_updated",
    entity_type: "admin_profile",
    entity_id: profile.user_id,
  });
  if (logError) console.error(`Could not log administrator profile update: ${logError.message}`);
  revalidatePath("/admin", "layout");
  redirect("/admin/account/?saved=1");
}

export async function changePassword(formData: FormData) {
  const profile = await requireAdmin({ allowPasswordChange: true });
  const password = z
    .string()
    .min(12, "Gunakan minimal 12 karakter.")
    .max(128)
    .safeParse(formData.get("password"));
  const confirmation = z
    .string()
    .safeParse(formData.get("password_confirmation"));

  if (!password.success || !confirmation.success) {
    redirect("/admin/change-password/?error=invalid");
  }
  if (password.data !== confirmation.data) {
    redirect("/admin/change-password/?error=mismatch");
  }

  const supabase = await createClient();
  const { error: passwordError } = await supabase.auth.updateUser({
    password: password.data,
  });
  if (passwordError) {
    redirect("/admin/change-password/?error=save");
  }

  const { error: profileError } = await supabase
    .from("admin_profiles")
    .update({ must_change_password: false })
    .eq("user_id", profile.user_id);

  if (profileError) {
    throw new Error(`Password changed, but the profile could not be updated: ${profileError.message}`);
  }

  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: "password_changed",
    entity_type: "admin_profile",
    entity_id: profile.user_id,
  });
  if (logError) console.error(`Could not log administrator password change: ${logError.message}`);

  redirect("/admin/?passwordChanged=1");
}
