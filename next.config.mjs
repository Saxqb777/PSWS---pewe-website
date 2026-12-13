/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // a driver's card picture is drawn with these fonts and the Marathi line, read from the disk
  outputFileTracingIncludes: {
    "/transport/card/\\[id\\]/image": ["./assets/van-card/**/*"],
  },
  experimental: {
    // a payment screenshot or a photo comes with the form; the phone makes it small first
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
