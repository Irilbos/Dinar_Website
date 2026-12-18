import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const email = "admin@dinarweddover.com";
const username = "admin";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!url || !serviceRoleKey || !siteUrl) {
  throw new Error(
    "Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SITE_URL and the server-only SUPABASE_SERVICE_ROLE_KEY in .env.local before bootstrapping the administrator.",
  );
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(targetEmail) {
  const perPage = 1000;
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      throw new Error(`Could not check existing Auth users: ${error.message}`);
    }

    const match = data.users.find(
      (candidate) =>
        candidate.email?.toLowerCase() === targetEmail.toLowerCase(),
    );
    if (match) return match;
    if (data.users.length < perPage) return null;
  }
}

function createTemporaryPassword() {
  return `Dw-${randomBytes(36).toString("base64url")}-7!`;
}

let user = await findUserByEmail(email);
let temporaryPassword;

if (user) {
  const { data: existingProfile, error } = await supabase
    .from("admin_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not inspect administrator profile: ${error.message}`);
  }
  if (existingProfile) {
    console.log(
      `Administrator ${email} is already initialized; no account was changed.`,
    );
    process.exit(0);
  }
}

if (!user) {
  const redirectTo = new URL(
    "/auth/callback?next=%2Fadmin%2F",
    siteUrl,
  ).toString();
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: { username, display_name: "Administrator" },
    redirectTo,
  });
  if (error) {
    throw new Error(
      `Could not invite ${email}. Verify the address and Supabase email delivery settings: ${error.message}`,
    );
  }

  user = data.user;
  temporaryPassword = createTemporaryPassword();
  const { error: passwordError } = await supabase.auth.admin.updateUserById(
    user.id,
    { password: temporaryPassword },
  );
  if (passwordError) {
    throw new Error(
      `The invitation was sent, but the temporary password could not be set: ${passwordError.message}`,
    );
  }
} else if (!user.email_confirmed_at) {
  if (!user.invited_at) {
    throw new Error(
      `${email} already exists in Supabase Auth but is not verified. Verify the email in Supabase Auth, then rerun this script; no administrator profile was created.`,
    );
  }

  temporaryPassword = createTemporaryPassword();
  const { error } = await supabase.auth.admin.updateUserById(user.id, {
    password: temporaryPassword,
  });
  if (error) {
    throw new Error(`Could not set the temporary password: ${error.message}`);
  }
}

if (!user.email_confirmed_at && !user.invited_at) {
  throw new Error(
    `${email} is not verified and no invitation is pending. Verify the address before granting administrator access.`,
  );
}

const { error: profileError } = await supabase.from("admin_profiles").insert({
  user_id: user.id,
  email,
  username,
  display_name: "Administrator",
  must_change_password: true,
});
if (profileError) {
  throw new Error(
    `Could not create the administrator profile: ${profileError.message}`,
  );
}

const { error: activityError } = await supabase.from("activity_logs").insert({
  actor_id: user.id,
  action: "administrator_initialized",
  entity_type: "admin_profile",
  entity_id: user.id,
});
if (activityError) {
  throw new Error(
    `Administrator created, but its activity log failed: ${activityError.message}`,
  );
}

console.log(`Administrator: ${email} (username: ${username})`);
if (temporaryPassword) {
  console.log(`Temporary password: ${temporaryPassword}`);
  console.log("Accept the Supabase invitation email before attempting to log in.");
  console.log("Change this password immediately after the first successful login.");
} else {
  console.log(
    "An existing verified Auth account was granted administrator access. Its password was not changed.",
  );
}
