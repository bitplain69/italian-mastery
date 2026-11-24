import type {NextConfig} from "next";
const config: NextConfig = {
  poweredByHeader:false, devIndicators:false, experimental:{cpus:2},
  async headers() {
    return [{source:"/sw.js",headers:[{key:"Cache-Control",value:"no-cache"}]},
      {source:"/:path*",headers:[{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"X-Frame-Options",value:"SAMEORIGIN"}]},
      {source:"/api/account/callback",headers:[{key:"Referrer-Policy",value:"no-referrer"}]}];
  }
};
export default config;
