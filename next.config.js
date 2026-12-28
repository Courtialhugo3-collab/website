/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          // CSP volontairement absente pour l'instant : Next.js injecte des
          // scripts inline pour l'hydratation, une CSP stricte demande une
          // mise en place par nonce. À ajouter dans une itération dédiée.
        ],
      },
    ];
  },
};

module.exports = nextConfig;
