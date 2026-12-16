import Image from "next/image";
import type { SpotifyPlaylistDetail } from "@/utils/spotify";

interface PlaylistCardProps {
	id: string;
	createdAt: string;
	playlist: SpotifyPlaylistDetail;
	isPriority?: boolean; // 新增：是否需要優先載入
}

export default function PlaylistCard({ id, createdAt, playlist, isPriority = false }: PlaylistCardProps) {
	return (
		<article className="group bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-light-beige/40 transition duration-300 flex flex-col justify-between shadow-lg">
			<div>
				{/* 封面圖片區塊 */}
				<div className="relative aspect-square bg-zinc-800 overflow-hidden">
					<Image
						src={playlist.coverImage}
						alt={playlist.name}
						fill
						sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
						className="object-cover group-hover:scale-105 transition duration-500"
						// 若為優先載入則加上 priority，否則保留預設 lazy
						priority={isPriority}
					/>
				</div>

				{/* 歌單文字資訊 */}
				<div className="p-5">
					<h2 className="text-white font-bold text-lg leading-snug line-clamp-1 group-hover:text-light-beige transition">{playlist.name}</h2>
					<p className="text-zinc-400 text-xs mt-1">
						由 <span className="text-zinc-300 font-medium">{playlist.ownerName}</span> 建立
					</p>

					{playlist.description && <p className="text-zinc-500 text-xs mt-2 line-clamp-2 leading-relaxed">{playlist.description}</p>}
				</div>
			</div>

			{/* 卡片底部操作與資訊 */}
			<footer className="px-5 py-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
				<div className="flex flex-col">
					<span>共 {playlist.totalTracks} 首曲目</span>
					<span className="text-[10px] text-zinc-500">
						{new Date(createdAt).toLocaleDateString("zh-TW", {
							year: "numeric",
							month: "short",
							day: "numeric",
						})}
					</span>
				</div>

				<a href={playlist.spotifyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-light-beige hover:underline font-semibold transition">
					前往收聽 ↗
				</a>
			</footer>
		</article>
	);
}
