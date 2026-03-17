const API_URL = 'http://localhost:3005';

export async function fetchBoards() {
    const res = await fetch(`${API_URL}/boards`);
    return res.json();
}

export async function createBoard(name: string) {
    const res = await fetch(`${API_URL}/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
    });
    return res.json();
}

export async function deleteBoard(id: number) {
    const res = await fetch(`${API_URL}/boards/${id}`, {
        method: 'DELETE',
    });
    return res.json();
}

export async function fetchBoard(id: string) {
    const res = await fetch(`${API_URL}/boards/${id}`);
    return res.json();
}

export async function createTask(task: any) {
    const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
    });
    return res.json();
}

export async function updateTask(id: number, updates: any) {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });
    return res.json();
}

export async function deleteTask(id: number) {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
    });
    return res.json();
}

export async function aiBreakdown(goal: string, count: number = 3) {
    const res = await fetch(`${API_URL}/tasks/ai-breakdown`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, count }),
    });
    return res.json();
}
