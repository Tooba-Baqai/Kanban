import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchBoards, createBoard, deleteBoard } from "../lib/api";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const [boards, setBoards] = useState<any[]>([]);
	const [newBoardName, setNewBoardName] = useState("");
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadBoards();
	}, []);

	async function loadBoards() {
		try {
			setLoading(true);
			const data = await fetchBoards();
			setBoards(data);
		} catch (error) {
			console.error("Failed to load boards", error);
		} finally {
			setLoading(false);
		}
	}

	async function handleCreateBoard(e: React.FormEvent) {
		e.preventDefault();
		if (!newBoardName.trim()) return;
		try {
			await createBoard(newBoardName);
			setNewBoardName("");
			loadBoards();
		} catch (error) {
			console.error("Failed to create board", error);
		}
	}

	async function handleDeleteBoard(id: number) {
		if (!confirm("Are you sure you want to delete this board?")) return;
		try {
			await deleteBoard(id);
			loadBoards();
		} catch (error) {
			console.error("Failed to delete board", error);
		}
	}

	return (
		<main className="min-h-screen font-sans animate-in bg-bg text-text">
			<div className="max-w-6xl mx-auto px-6 py-16">
				{/* Hero Section */}
				<header className="mb-20">
					<div className="flex items-center gap-2 mb-4">
						<span className="text-muted font-bold">My App</span>
						<span className="text-muted/50 font-bold">/</span>
						<span className="text-muted font-bold">Home</span>
					</div>
					<h1 className="text-6xl font-extrabold text-text mb-6 tracking-tight">
						Sprint <span className="text-brand-blue">Planner</span>
					</h1>
					<p className="text-muted text-lg max-w-2xl leading-relaxed">
						Orchestrate your workflow with AI-powered precision.<br />
						Organize boards, track progress, and build faster.
					</p>
				</header>

				{/* Start New Board */}
				<div className="mb-20">
					<h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted mb-6 font-mono">INITIALIZE PROJECT</h2>
					<form onSubmit={handleCreateBoard} className="flex items-center bg-panel rounded-2xl overflow-hidden border border-border p-2 pr-4 shadow-xl shadow-black/5">
						<div className="pl-6 pr-4 flex items-center justify-center text-muted">
							<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
							</svg>
						</div>
						<input
							type="text"
							value={newBoardName}
							onChange={(e) => setNewBoardName(e.target.value)}
							placeholder="Kanban project"
							className="flex-1 bg-transparent border-none py-4 text-text placeholder:text-muted/50 focus:outline-none text-lg font-bold"
						/>
						<button
							type="submit"
							className="bg-brand-blue hover:bg-brand-blue-hover text-white px-8 py-3 rounded-xl font-black text-sm transition-all uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-brand-blue/20 active:scale-95 ml-4"
						>
							CREATE <span className="text-xl">+</span>
						</button>
					</form>
				</div>

				{/* Boards List */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{loading ? (
						<div className="text-muted/20">Loading workspace...</div>
					) : (
						boards.map((board) => (
							<Link
								key={board.id}
								to="/board/$id"
								params={{ id: board.id.toString() }}
								className="group glass-card p-10 rounded-3xl transition-all relative overflow-hidden flex flex-col h-full"
							>
								<div className="absolute top-0 left-0 w-1.5 h-full bg-brand-blue/30 group-hover:bg-brand-blue transition-all"></div>

								<div className="flex justify-between items-start mb-10">
									<div className="text-brand-blue">
										<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
										</svg>
									</div>
									<button
										onClick={(e) => {
											e.preventDefault();
											e.stopPropagation();
											handleDeleteBoard(board.id);
										}}
										className="bg-red-500/10 text-red-500/50 hover:text-red-400 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
									>
										<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
										</svg>
									</button>
								</div>

								<h3 className="text-3xl font-black text-text group-hover:text-brand-blue mb-2 truncate pr-6 transition-colors tracking-tight">
									{board.name}
								</h3>
								<div className="mt-auto pt-6 flex justify-between items-center text-muted text-xs font-bold uppercase tracking-widest border-t border-border">
									<span>Launch Task Room</span>
									<svg className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
									</svg>
								</div>
							</Link>
						))
					)}
				</div>
			</div>
		</main>
	);
}
