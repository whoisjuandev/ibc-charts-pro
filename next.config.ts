import type {NextConfig} from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@astryxdesign/core", "@astryxdesign/theme-neutral"],
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
