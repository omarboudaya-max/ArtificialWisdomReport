import type { NextConfig } from "next";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.auditingartificialwisdom.com").replace(/\/+$/, "");
const VERCEL_ALIAS = "artificial-wisdom-report.vercel.app";

const nextConfig: NextConfig = {
  async redirects() {
    if (new URL(SITE).host === VERCEL_ALIAS) return [];
    // Supabase sends email links to SITE, and the sign-up cookie they need only exists on the host where sign-up
    // started. So everyone has to sign up on SITE. Preview deployments use other hosts and are not affected.
    return [{
      source: "/:path((?!api/|auth/).*)",
      has: [{ type: "host", value: VERCEL_ALIAS }],
      destination: `${SITE}/:path`,
      permanent: false,
    }];
  },
};

export default nextConfig;
