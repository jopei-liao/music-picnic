import Link from "next/link";
import LoadingTrigger from "@/modules/components/LoadingTrigger";
import PlaylistCard from "@/modules/components/playlistcard";
import { supabase } from "@/utils/supabase";
import { getPlaylistDetail, type SpotifyPlaylistDetail } from "@/utils/spotify";

// 1. 定義資料庫歌單物件型別
interface PlaylistRecord {
	id: string;
	playlist_id: string;
	raw_url: string;
	created_at: string;
}

// 結合 Supabase 紀錄與 Spotify 詳細資訊的複合型別
export interface HomePlaylistItem {
	dbId: string;
	createdAt: string;
	spotify: SpotifyPlaylistDetail;
}

// 2. 伺服器端資料查詢函式：整合 Supabase 與 Spotify Web API
async function getHomePlaylists(): Promise<HomePlaylistItem[]> {
	try {
		// 從 Supabase 取得所有歌單紀錄
		const { data, error } = await supabase.from("playlists").select("*").order("created_at", { ascending: false });

		if (error || !data) {
			console.error("資料庫讀取失敗:", error?.message);
			return [];
		}

		// 平行向 Spotify API 查詢每個歌單的詳細資料
		const detailPromises = (data as PlaylistRecord[]).map(async item => {
			const spotifyData = await getPlaylistDetail(item.playlist_id);
			if (!spotifyData) return null;

			return {
				dbId: item.id,
				createdAt: item.created_at,
				spotify: spotifyData,
			};
		});

		const results = await Promise.all(detailPromises);

		// 過濾掉取得失敗 (null) 的項目
		return results.filter((item): item is HomePlaylistItem => item !== null);
	} catch (err) {
		console.error("連線發生異常:", err);
		return [];
	}
}

// 3. 首頁 Server Component
const Content = async () => {
	const playlists = await getHomePlaylists();

	return (
		<>
			{/* 觸發全域 Loading 5 秒平滑退場 */}
			<LoadingTrigger />

			{/* 4. 空狀態提示：當目前沒有任何資料時 */}
			{playlists.length === 0 ? (
				<section className="space-y-6 min-w-xs max-w-md mx-auto">
					<h1 className="text-light-beige text-2xl md:text-4xl font-bold text-center mb-15 leading-12">
						哭哭！
						<br />
						目前還沒有人分享歌單！
					</h1>
					<Link
						href="/share"
						className="block w-[20em] md:w-[17.5em] m-auto cursor-pointer rounded-lg bg-light-beige px-4 py-3 font-bold text-[.875em] md:text-base text-center text-dark-gray hover:bg-dark-beige hover:text-white active:scale-[0.98] transition-all duration-200 shadow-lg"
					>
						成為第一個分享的人！
					</Link>
				</section>
			) : (
				/* 5. 歌單展示區域 */
				<main className="w-full mx-auto pt-25 py-8 px-4">
					<header className="mb-10 text-center">
						<h1 className="text-light-beige text-3xl md:text-4xl font-bold leading-tight mb-2">快來聽聽看！</h1>
					</header>
					{/* 歌單卡片列表 (Grid 佈局) */}
					<div className="w-full grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-6">
						{playlists.map((item, index) => (
							<PlaylistCard
								key={item.dbId}
								id={item.dbId}
								createdAt={item.createdAt}
								playlist={item.spotify}
								isPriority={index < 3} // 第一張圖片立即優先載入
							/>
						))}
					</div>
				</main>
			)}
		</>
	);
};

export default Content;
