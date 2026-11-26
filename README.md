# Robot Rescue

An interactive pathfinding project that compares Breadth-First Search (BFS)
and Dijkstra's algorithm on an editable grid.

## Run locally on Windows

Install Python 3.10 or newer. From the project root, run these commands:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

Open http://127.0.0.1:8000 in your browser. Interactive API documentation
is available at http://127.0.0.1:8000/docs.

## How it works

- Edit the grid by placing walls or mud.
- Select **रास्ते खोजो** to send the board to `POST /api/compare`.
- BFS uses a queue to find a path with the fewest moves.
- Dijkstra uses a min-heap to find a path with the lowest battery cost.
- Entering a clear tile costs 1 battery. Entering mud costs 4.
  The starting tile has no cost.
- Both algorithms return the path, move count, battery cost, and visited cells.

On the default board, BFS takes 4 steps and spends 10 battery.
Dijkstra takes 6 steps and spends 6 battery.

## Project structure

- `backend/algorithms.py` implements BFS and Dijkstra.
- `backend/main.py` validates the board, exposes the API, and serves the frontend.
- `frontend/` contains the board editor and the side-by-side results.

## Complexity

For V traversable cells and E connections, BFS takes O(V + E) time.
Dijkstra uses a binary heap and takes O((V + E) log V) time on this grid.