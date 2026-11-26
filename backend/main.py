from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .algorithms import bfs, dijkstra

app = FastAPI(title="Robot Rescue")


class BoardRequest(BaseModel):
    grid: list[list[Literal[".", "M", "#"]]] = Field(min_length=1, max_length=30)
    start: tuple[int, int]
    goal: tuple[int, int]


@app.post("/api/compare")
def compare_routes(board: BoardRequest):
    grid = board.grid
    width = len(grid[0])

    if not 1 <= width <= 30 or any(len(row) != width for row in grid):
        raise HTTPException(400, "बोर्ड की सभी कतारों की लंबाई बराबर होनी चाहिए।")

    for row, col in (board.start, board.goal):
        if not (0 <= row < len(grid) and 0 <= col < width):
            raise HTTPException(400, "शुरुआत और लक्ष्य बोर्ड के अंदर होने चाहिए।")
        if grid[row][col] == "#":
            raise HTTPException(400, "शुरुआत या लक्ष्य पर दीवार नहीं हो सकती।")

    return {
        "bfs": bfs(grid, board.start, board.goal),
        "dijkstra": dijkstra(grid, board.start, board.goal),
    }


frontend = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=frontend, html=True), name="frontend")