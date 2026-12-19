/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // the PDF route starts a real browser: these are loaded as they are, never bundled
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  // a driver's card picture is drawn with these fonts and the Marathi line, read from the disk
  outputFileTracingIncludes: {
    "/transport/card/\\[id\\]/image": ["./assets/van-card/**/*"],
    "/card/\\[code\\]/image": ["./assets/pewe-card/**/*", "./public/images/psws-seal.jpg"],
    // the headless Chromium that makes a page into a PDF is kept packed in the package
    "/erp/pdf": ["./node_modules/@sparticuz/chromium/bin/**", "./assets/pdf-fonts/**"],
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
