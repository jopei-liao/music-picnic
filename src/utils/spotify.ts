// 取得 Spotify 存取憑證 (Access Token)
async function getSpotifyAccessToken(): Promise<string | null> {
	const clientId = process.env.SPOTIFY_CLIENT_ID;
	const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

	if (!clientId || !clientSecret) {
		console.error("缺少 SPOTIFY_CLIENT_ID 或 SPOTIFY_CLIENT_SECRET 環境變數");
		return null;
	}

	const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

	try {
		const response = await fetch("https://accounts.spotify.com/api/token", {
			method: "POST",
			headers: {
				Authorization: `Basic ${basicAuth}`,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: "grant_type=client_credentials",
			// 設定快取策略，避免每次請求重複換取 token
			next: { revalidate: 3500 },
		});

		if (!response.ok) {
			throw new Error(`取得 Token 失敗: ${response.statusText}`);
		}

		const data = await response.json();
		return data.access_token;
	} catch (error) {
		console.error("Spotify 認證錯誤:", error);
		return null;
	}
}

// 定義我們要使用的歌單詳細資料型別
export interface SpotifyPlaylistDetail {
	id: string;
	name: string;
	description: string;
	coverImage: string;
	ownerName: string;
	totalTracks: number;
	spotifyUrl: string;
}

// 根據 playlistId 向 Spotify API 取得資料
export async function getPlaylistDetail(playlistId: string): Promise<SpotifyPlaylistDetail | null> {
	const token = await getSpotifyAccessToken();
	if (!token) return null;

	try {
		const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}`, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
			// 快取 1 小時，避免頻繁呼叫超過 Spotify API 限制
			next: { revalidate: 3600 },
		});

		if (!response.ok) {
			console.error(`無法取得歌單 ${playlistId} 的資料: ${response.statusText}`);
			return null;
		}

		const data = await response.json();

		return {
			id: data.id,
			name: data.name,
			description: data.description || "",
			coverImage: data.images?.[0]?.url || "/placeholder.png",
			ownerName: data.owner?.display_name || "未知使用者",
			totalTracks: data.items?.total || "-",
			spotifyUrl: data.external_urls?.spotify || "",
		};
	} catch (error) {
		console.error(`解析歌單 ${playlistId} 失敗:`, error);
		return null;
	}
}
