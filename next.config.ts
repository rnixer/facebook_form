// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   output: "export",
//   images: { unoptimized: true },
//   // assetPrefix: "./",
// };

// export default nextConfig;

// next.config.ts
// import type { NextConfig } from "next";

// const base = process.env.NEXT_BASE_PATH || ""; // เช่น "company1"
// const fileMode = process.env.FILE_MODE === "1"; // ถ้าจะเปิดแบบ file:// (ไม่จำเป็นก็ไม่ต้องใช้)

// const nextConfig: NextConfig = {
//   output: "export",
//   images: { unoptimized: true },

//   // ใช้เมื่อเสิร์ฟใต้โฟลเดอร์ย่อย เช่น /company1
//   ...(base
//     ? {
//         basePath: `/${base}`,
//         assetPrefix: `/${base}`,
//       }
//     : {}),

//   // โหมด file:// เท่านั้น (ปกติไม่ต้อง)
//   ...(fileMode
//     ? {
//         assetPrefix: "./",
//         trailingSlash: true,
//       }
//     : {}),
// };

// export default nextConfig;

// next.config.ts
// next.config.ts
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default (phase: string): NextConfig => {
  const subroot = process.env.NEXT_SUBROOT || "";
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const onSubroot = Boolean(subroot);

  return {
    // output: "export",
    images: { unoptimized: true },

    // ให้ _next ใช้เส้นทางสัมพัทธ์ด้วย
    ...(onSubroot && !isDev ? { assetPrefix: "./", trailingSlash: true } : {}),

    // 👇 ใช้กับ asset ฝั่ง <img>, <link>, <script> ที่เราเขียนเอง
    env: {
      NEXT_PUBLIC_PREFIX: onSubroot && !isDev ? "." : "",
    },
  };
};
