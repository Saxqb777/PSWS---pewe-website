/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // a driver's card picture is drawn with these fonts and the Marathi line, read from the disk
  outputFileTracingIncludes: {
    "/transport/card/\\[id\\]/image": ["./assets/van-card/**/*"],
    "/card/\\[code\\]/image": ["./assets/pewe-card/**/*", "./public/images/psws-seal.jpg"],
  },
  // Gulf & Shipping became Live in Shipping & Clearance: old links and shared links keep working
  async redirects() {
    return [{ source: "/gulf", destination: "/logistics/live", permanent: false }];
  },
  // pictures the site shrinks for each screen: Pewe's seal, and a business's photos (never a notice's)
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/business/photo/**", search: "" },
    ],
  },
  experimental: {
    // a payment screenshot or a photo comes with the form; the phone makes it small first
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
