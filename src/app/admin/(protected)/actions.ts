"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const profile = await requireAdmin({ allowPasswordChange: true });
  const supabase = await createClient();
  const { error: logError } = await supabase.from("activity_logs").insert({
    actor_id: profile.user_id,
    action: "logout",
    entity_type: "admin_profile",
    entity_id: profile.user_id,
  });
  if (logError) throw new Error(`Could not log out activity: ${logError.message}`);
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  redirect("/admin/login/");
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
  if (logError) {
    throw new Error(`Password changed, but the activity log could not be saved: ${logError.message}`);
  }

  redirect("/admin/");
}
