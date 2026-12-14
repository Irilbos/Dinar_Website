export function cn(
  ...values: Array<string | false | null | undefined>
): string {
  return values.filter(Boolean).join(" ");
}

export function normalizePath(pathname: string | null | undefined): string {
  const value = (pathname || "/").replace(/\/+$/, "");
  return value || "/";
}

export function isActivePath(
  pathname: string | null | undefined,
  href: string,
): boolean {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (target === "/") return current === "/";
  return current === target || current.startsWith(`${target}/`);
}
