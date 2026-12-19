import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./server";

export type AdminProfile = {
  user_id: string;
  email: string;
  username: string;
  display_name: string;
  must_change_password: boolean;
};

export const getAdminProfile = cache(async (): Promise<AdminProfile | null> => {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError) {
    throw new Error(`Could not verify the administrator session: ${claimsError.message}`);
  }

  const userId = claimsData?.claims.sub;
  if (typeof userId !== "string") return null;

  const { data, error } = await supabase
    .from("admin_profiles")
    .select("user_id, email, username, display_name, must_change_password")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load the administrator profile: ${error.message}`);
  }

  return data;
});

export async function requireAdmin(options: { allowPasswordChange?: boolean } = {}) {
  const profile = await getAdminProfile();
  if (!profile) redirect("/admin/login/");
  if (profile.must_change_password && !options.allowPasswordChange) {
    redirect("/admin/change-password/");
  }
  return profile;
}
