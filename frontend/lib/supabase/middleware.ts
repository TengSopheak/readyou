import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes an expired session and passes it to both the page and the browser.
 * Call it from proxy.ts once accounts exist. It does not restrict access to any page.
 * Return the response as is, because dropping its cookies or headers signs visitors out.
 */
export async function updateSession(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    response = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                    // Without these a CDN could cache one visitor's session and serve it to another.
                    Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
                },
            },
        },
    );

    // This call performs the refresh. Keep it directly after creating the client.
    await supabase.auth.getClaims();

    return response;
}
