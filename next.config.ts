import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	reactCompiler: true,
	images: {
		remotePatterns: [
			// 匹配所有以 .scdn.co 結尾的子網域 (例如 i.scdn.co, mosaic.scdn.co)
			{
				protocol: "https",
				hostname: "**.scdn.co",
			},
			// 匹配所有以 .spotifycdn.com 結尾的子網域 (例如 image-cdn-fa.spotifycdn.com)
			{
				protocol: "https",
				hostname: "**.spotifycdn.com",
			},
		],
	},
	allowedDevOrigins: ["192.168.50.108"],
};

export default nextConfig;
