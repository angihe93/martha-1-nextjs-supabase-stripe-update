import { checkEntitlement } from "@/utils/entitlements";

export async function POST() {
  const { hasAccess, error } = await checkEntitlement("premium");

  if (error || !hasAccess) {
    return new Response("Error checking entitlements", { status: 500 });
  }

  if (!hasAccess) {
    return new Response("Access not granted", { status: 403 });
  }

  const response = await fetch("https://api.thecatapi.com/v1/images/search");
  const json = await response.json();
  return new Response(JSON.stringify(json));
}
