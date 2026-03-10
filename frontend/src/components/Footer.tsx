export default function Footer() {
	return (
		<footer className="border-t border-white/5 py-12 bg-[#09090b]">
			<div className="page-wrap flex flex-col md:flex-row justify-between items-center gap-6">
				<div className="flex items-center gap-3 opacity-40">
					<div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
						<svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
						</svg>
					</div>
					<span className="text-sm font-black uppercase tracking-tighter text-white">
						Aether <span className="text-blue-500">Flow</span>
					</span>
				</div>
				<p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
					&copy; {new Date().getFullYear()} Aether Orchestration Systems. All rights reserved.
				</p>
				<div className="flex gap-6">
					<span className="text-[10px] font-black text-slate-700 uppercase tracking-widest cursor-pointer hover:text-slate-400">Security</span>
					<span className="text-[10px] font-black text-slate-700 uppercase tracking-widest cursor-pointer hover:text-slate-400">Terminal</span>
				</div>
			</div>
		</footer>
	);
}
