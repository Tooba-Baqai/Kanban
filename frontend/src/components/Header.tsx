import { Link } from "@tanstack/react-router";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
	return (
		<header className="sticky top-0 z-[100] border-b border-border bg-bg/60 backdrop-blur-xl h-20 flex items-center shrink-0">
			<nav className="page-wrap flex items-center justify-between">
				<div className="flex items-center gap-12">
					<Link
						to="/"
						className="group flex items-center gap-3 no-underline"
					>
						<div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform text-white">
							<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
							</svg>
						</div>
						<span className="text-xl font-black text-text group-hover:bg-gradient-to-r group-hover:from-text group-hover:to-brand-blue transition-all uppercase tracking-tighter">
							Sprint <span className="text-brand-blue">Planner</span>
						</span>
					</Link>

					<div className="hidden md:flex items-center gap-10">
						<Link
							to="/"
							className="text-sm font-bold text-muted hover:text-text transition-colors uppercase tracking-widest"
							activeProps={{ className: "text-text" }}
						>
							Dashboard
						</Link>
						<span className="text-border text-xs opacity-50">|</span>
						<span className="text-xs font-black text-brand-blue uppercase tracking-widest bg-brand-blue/10 px-3 py-1.5 rounded-lg border border-brand-blue/20">Active Session</span>
					</div>
				</div>

				<div className="flex items-center gap-12 ml-6">
					<div className="hidden sm:flex flex-col items-end gap-1.5 text-right">
						<p className="text-[10px] font-black text-muted uppercase tracking-[0.2em] leading-none opacity-60">Current Project</p>
						<p className="text-xs font-bold text-text leading-none">Default Workspace</p>
					</div>

					<div className="h-8 w-px bg-border/40 hidden sm:block"></div>

					<ThemeToggle />

					<div className="w-10 h-10 rounded-full bg-panel border border-border flex items-center justify-center text-xs font-black text-muted cursor-pointer hover:border-brand-blue/50 hover:text-text transition-all shadow-inner">
						JD
					</div>
				</div>
			</nav>
		</header>
	);
}

