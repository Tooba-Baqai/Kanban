import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchBoard, createTask, updateTask, deleteTask, aiBreakdown } from "../lib/api";

type Priority = "Low" | "Medium" | "High";
type Status = "Backlog" | "In Progress" | "Done";

interface Task {
    id: number;
    boardId: number;
    title: string;
    description: string | null;
    priority: Priority;
    status: Status;
    createdAt: string;
}

interface Board {
    id: number;
    name: string;
    tasks: Task[];
    createdAt: string;
}

export const Route = createFileRoute("/board/$id")({
    component: BoardPage,
});

function BoardPage() {
    const { id } = Route.useParams();
    const [board, setBoard] = useState<Board | null>(null);
    const [loading, setLoading] = useState(true);

    // AI Modal
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [aiGoal, setAiGoal] = useState("");
    const [aiSuggestions, setAiSuggestions] = useState<Partial<Task>[]>([]);
    const [aiCount, setAiCount] = useState(3);
    const [isAiGenerating, setIsAiGenerating] = useState(false);

    // Task Modal (Create/Edit)
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "Medium" as Priority });

    useEffect(() => {
        loadBoard();
    }, [id]);

    async function loadBoard() {
        try {
            setLoading(true);
            const data = await fetchBoard(id);
            setBoard(data);
        } catch (error) {
            console.error("Failed to load board", error);
        } finally {
            setLoading(false);
        }
    }

    const columns: Status[] = ["Backlog", "In Progress", "Done"];

    async function handleMoveTask(taskId: number, newStatus: Status) {
        try {
            await updateTask(taskId, { status: newStatus });
            loadBoard();
        } catch (error) {
            console.error("Failed to move task", error);
        }
    }

    async function handleDeleteTask(taskId: number) {
        if (!confirm("Delete this task?")) return;
        try {
            await deleteTask(taskId);
            loadBoard();
        } catch (error) {
            console.error("Failed to delete task", error);
        }
    }

    async function handleSaveTask(e: React.FormEvent) {
        e.preventDefault();
        try {
            if (editingTask) {
                await updateTask(editingTask.id, taskForm);
            } else {
                await createTask({ ...taskForm, boardId: parseInt(id), status: "Backlog" });
            }
            setTaskForm({ title: "", description: "", priority: "Medium" });
            setEditingTask(null);
            setIsTaskModalOpen(false);
            loadBoard();
        } catch (error) {
            console.error("Failed to save task", error);
        }
    }

    function openEditModal(task: Task) {
        setEditingTask(task);
        setTaskForm({ title: task.title, description: task.description || "", priority: task.priority });
        setIsTaskModalOpen(true);
    }

    async function handleAiGenerate() {
        if (!aiGoal.trim()) return;
        try {
            setIsAiGenerating(true);
            const data = await aiBreakdown(aiGoal, aiCount);
            setAiSuggestions(data.tasks);
        } catch (error) {
            console.error("AI Generation failed", error);
        } finally {
            setIsAiGenerating(false);
        }
    }

    async function handleApproveAiTasks() {
        try {
            for (const task of aiSuggestions) {
                await createTask({ ...task, boardId: parseInt(id), status: "Backlog" });
            }
            setAiSuggestions([]);
            setAiGoal("");
            setIsAiModalOpen(false);
            loadBoard();
        } catch (error) {
            console.error("Failed to save AI tasks", error);
        }
    }

    if (loading) return <div className="flex justify-center p-20 font-sans"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>;
    if (!board) return <div className="text-center p-20 text-white font-sans">Board not found.</div>;

    return (
        <main className="min-h-screen font-sans animate-in bg-bg text-text">
            <div className="max-w-[1600px] mx-auto px-6 py-12">
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-16">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <Link to="/" className="p-2 bg-panel hover:bg-panel/80 rounded-xl transition-all text-muted hover:text-text border border-border">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </Link>
                            <span className="text-xs font-black uppercase tracking-[0.3em] text-brand-blue/50">Project Instance</span>
                        </div>
                        <h1 className="text-5xl font-extrabold tracking-tight text-text mb-2">{board.name}</h1>
                        <div className="flex items-center gap-6 text-muted text-sm font-bold">
                            <span className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]"></span>
                                Live Sync Active
                            </span>
                            <span className="flex items-center gap-2">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                                {board.tasks?.length || 0} Entities
                            </span>
                        </div>
                    </div>
                    <div className="flex gap-4 w-full lg:w-auto">
                        <button
                            onClick={() => setIsAiModalOpen(true)}
                            className="flex-1 lg:flex-none bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-2xl shadow-blue-600/20 active:scale-95 border border-blue-400/20 group uppercase tracking-widest text-sm"
                        >
                            <svg className="h-5 w-5 group-hover:rotate-12 transition-transform" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M11.3 1.047a1 1 0 01.897.95V4.69l3.393-.582a1 1 0 011.17 1.325l-5.636 10.591a1 1 0 01-1.649.033L6.58 11.027l-3.32.553a1 1 0 01-1.121-1.385l4.318-8.216a1 1 0 011.391-.433L10 2.4l1.3-1.353z" clipRule="evenodd" />
                            </svg>
                            AI Architect
                        </button>
                        <button
                            onClick={() => { setEditingTask(null); setTaskForm({ title: "", description: "", priority: "Medium" }); setIsTaskModalOpen(true); }}
                            className="flex-1 lg:flex-none border border-border bg-panel text-text hover:bg-panel/80 px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-sm"
                        >
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Standard Entry
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {columns.map((status) => (
                        <div key={status} className="flex flex-col h-full group">
                            <div className="flex justify-between items-center mb-8 px-2">
                                <h2 className="font-black text-muted uppercase tracking-[0.3em] text-[10px] flex items-center gap-4 group-focus-within:text-brand-blue transition-colors">
                                    <span className={`w-2 h-2 rounded-full ${status === 'Backlog' ? 'bg-muted/50' :
                                        status === 'In Progress' ? 'bg-amber-500' : 'bg-emerald-500'
                                        }`}></span>
                                    {status}
                                </h2>
                                <span className="bg-panel text-muted text-[10px] font-black py-1.5 px-3 rounded-lg border border-border">
                                    {board.tasks?.filter((t) => t.status === status).length || 0}
                                </span>
                            </div>

                            <div className="flex-1 space-y-6">
                                {board.tasks
                                    ?.filter((t) => t.status === status)
                                    .map((task) => (
                                        <div
                                            key={task.id}
                                            className="glass-card p-6 rounded-[1.5rem] hover:bg-panel/80 transition-all group/card border-border relative overflow-hidden shadow-lg"
                                        >
                                            <div className="absolute top-0 left-0 w-1.5 h-full opacity-40 group-hover/card:opacity-100 transition-opacity" style={{
                                                backgroundColor: task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#3b82f6' : '#64748b'
                                            }}></div>

                                            <div className="flex justify-between items-start mb-4">
                                                <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest ${task.priority === 'High' ? 'bg-red-500/10 text-red-500 border border-red-500/10' :
                                                    task.priority === 'Medium' ? 'bg-brand-blue/10 text-brand-blue border border-brand-blue/10' :
                                                        'bg-muted/10 text-muted border border-border'
                                                    }`}>
                                                    {task.priority}
                                                </span>
                                                <div className="flex gap-1 opacity-0 group-hover/card:opacity-100 transition-all">
                                                    <button
                                                        onClick={() => openEditModal(task)}
                                                        className="p-2 text-muted hover:text-brand-blue hover:bg-brand-blue/10 rounded-xl transition-all"
                                                    >
                                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleDeleteTask(task.id);
                                                        }}
                                                        className="p-2 text-muted hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                                    >
                                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>

                                            <h3 className="font-extrabold text-text mb-3 text-xl leading-tight tracking-tight group-hover/card:text-brand-blue transition-colors uppercase">{task.title}</h3>
                                            {task.description && <p className="text-muted text-sm mb-6 line-clamp-3 font-medium leading-relaxed">{task.description}</p>}

                                            <div className="flex gap-2">
                                                {columns.filter(c => c !== status).map(c => (
                                                    <button
                                                        key={c}
                                                        onClick={() => handleMoveTask(task.id, c)}
                                                        className="flex-1 py-3 text-[10px] font-black rounded-xl bg-panel/40 hover:bg-brand-blue hover:text-white text-muted transition-all border border-border uppercase tracking-widest"
                                                    >
                                                        To {c}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Task Modal (Create/Edit) */}
            {isTaskModalOpen && (
                <div className="fixed inset-0 bg-bg/90 backdrop-blur-xl flex items-center justify-center z-50 p-6 animate-in">
                    <div className="bg-panel border border-border w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col">
                        <div className="p-8 border-b border-border bg-gradient-to-r from-brand-blue/10 to-transparent flex justify-between items-center">
                            <h2 className="text-2xl font-black text-text">{editingTask ? 'EDIT ENTITY' : 'NEW ENTITY'}</h2>
                            <button onClick={() => setIsTaskModalOpen(false)} className="text-muted hover:text-text transition-colors">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleSaveTask} className="p-10 space-y-8">
                            <input
                                autoFocus
                                required
                                type="text"
                                value={taskForm.title}
                                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                                className="w-full bg-bg/50 border border-border rounded-2xl px-6 py-4 text-text placeholder:text-muted/40 text-xl font-bold focus:outline-none focus:border-brand-blue transition-colors"
                                placeholder="Entry Designation"
                            />
                            <textarea
                                value={taskForm.description}
                                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                                className="w-full bg-bg/50 border border-border rounded-2xl px-6 py-4 text-text placeholder:text-muted/40 min-h-[140px] resize-none focus:outline-none focus:border-brand-blue transition-colors"
                                placeholder="Description Details"
                            />
                            <div className="grid grid-cols-3 gap-4">
                                {(["Low", "Medium", "High"] as Priority[]).map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setTaskForm({ ...taskForm, priority: p })}
                                        className={`py-4 text-[10px] font-black rounded-xl border-2 transition-all uppercase tracking-widest ${taskForm.priority === p
                                            ? 'bg-brand-blue border-brand-blue text-white shadow-lg shadow-brand-blue/20'
                                            : 'bg-panel border-border text-muted hover:border-muted/30'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-brand-blue hover:bg-brand-blue-hover text-white font-black py-5 rounded-2xl transition-all uppercase tracking-widest text-lg shadow-xl shadow-brand-blue/20"
                            >
                                COMMIT CHANGES
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* AI Breakdown Modal */}
            {isAiModalOpen && (
                <div className="fixed inset-0 bg-bg/95 backdrop-blur-2xl flex items-center justify-center z-[110] p-6 animate-in">
                    <div className="bg-panel border border-border w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl flex flex-col">
                        <div className="p-10 border-b border-border flex justify-between items-center bg-brand-blue/5">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-brand-blue rounded-2xl flex items-center justify-center text-white">
                                    <svg className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M11.3 1.047a1 1 0 01.897.95V4.69l3.393-.582a1 1 0 011.17 1.325l-5.636 10.591a1 1 0 01-1.649.033L6.58 11.027l-3.32.553a1 1 0 01-1.121-1.385l4.318-8.216a1 1 0 011.391-.433L10 2.4l1.3-1.353z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-text uppercase tracking-wider">AI Architect</h2>
                                    <p className="text-brand-blue/50 text-xs font-bold uppercase tracking-widest">Procedural Decomposition</p>
                                </div>
                            </div>
                            <button onClick={() => setIsAiModalOpen(false)} className="text-muted hover:text-text transition-colors">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-12 space-y-10">
                            {!aiSuggestions.length ? (
                                <div className="space-y-8 text-center py-10">
                                        <input
                                            autoFocus
                                            type="text"
                                            value={aiGoal}
                                            onChange={(e) => setAiGoal(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
                                            className="w-full bg-panel border-b-2 border-border py-4 px-2 text-text focus:outline-none focus:border-brand-blue transition-all text-2xl font-black placeholder:text-muted/20"
                                            placeholder="INPUT MISSION DIRECTIVE"
                                        />
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="flex justify-between w-full text-[10px] font-black text-muted uppercase tracking-widest px-2">
                                                <span>Complexity Level</span>
                                                <span className="text-brand-blue">{aiCount} Entities</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="1"
                                                max="10"
                                                value={aiCount}
                                                onChange={(e) => setAiCount(parseInt(e.target.value))}
                                                className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-brand-blue"
                                            />
                                        </div>
                                        <button
                                            onClick={handleAiGenerate}
                                            disabled={isAiGenerating || !aiGoal.trim()}
                                            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-black px-12 py-5 rounded-2xl transition-all shadow-xl shadow-blue-600/30 uppercase tracking-[0.2em] text-sm"
                                        >
                                            {isAiGenerating ? 'CALCULATING...' : 'EXECUTE ANALYSIS'}
                                        </button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 scrollbar-hide">
                                        {aiSuggestions?.map((s, idx) => (
                                            <div key={idx} className="bg-bg/50 border border-border p-6 rounded-2xl space-y-4">
                                                <input
                                                    type="text"
                                                    value={s.title}
                                                    onChange={(e) => {
                                                        const newSuggestions = [...aiSuggestions];
                                                        newSuggestions[idx] = { ...s, title: e.target.value };
                                                        setAiSuggestions(newSuggestions);
                                                    }}
                                                    className="w-full bg-transparent text-text font-black uppercase text-sm border-b border-border/30 focus:border-brand-blue focus:outline-none pb-1"
                                                    placeholder="Task Title"
                                                />
                                                <textarea
                                                    value={s.description}
                                                    onChange={(e) => {
                                                        const newSuggestions = [...aiSuggestions];
                                                        newSuggestions[idx] = { ...s, description: e.target.value };
                                                        setAiSuggestions(newSuggestions);
                                                    }}
                                                    className="w-full bg-transparent text-muted text-sm font-medium leading-relaxed focus:outline-none resize-none border-b border-border/30 focus:border-brand-blue pb-1"
                                                    rows={2}
                                                    placeholder="Task Description"
                                                />
                                                <div className="flex gap-2">
                                                    {(["Low", "Medium", "High"] as Priority[]).map((p) => (
                                                        <button
                                                            key={p}
                                                            type="button"
                                                            onClick={() => {
                                                                const newSuggestions = [...aiSuggestions];
                                                                newSuggestions[idx] = { ...s, priority: p };
                                                                setAiSuggestions(newSuggestions);
                                                            }}
                                                            className={`px-3 py-1 text-[9px] font-black rounded-lg border transition-all uppercase tracking-widest ${s.priority === p
                                                                ? 'bg-brand-blue border-brand-blue text-white shadow-lg shadow-brand-blue/20'
                                                                : 'bg-panel/50 border-border text-muted hover:border-muted/30'
                                                                }`}
                                                        >
                                                            {p}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-4 pt-10">
                                        <button
                                            onClick={() => setAiSuggestions([])}
                                            className="flex-1 bg-panel text-muted py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-panel/80 border border-border"
                                        >
                                            ABORT
                                        </button>
                                        <button
                                            onClick={handleApproveAiTasks}
                                            className="flex-1 bg-brand-blue text-white py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-brand-blue-hover"
                                        >
                                            DEPLOY SEQUENCE
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
