from collections import deque
from heapq import heappop, heappush

DIRECTIONS = [(-1, 0), (0, 1), (1, 0), (0, -1)]
BATTERY_COST = {".": 1, "M": 4}


def neighbors(grid, cell):
    row, col = cell

    for dr, dc in DIRECTIONS:
        nr, nc = row + dr, col + dc
        inside = 0 <= nr < len(grid) and 0 <= nc < len(grid[0])
        if inside and grid[nr][nc] != "#":
            yield nr, nc


def make_result(grid, parents, visited, goal):
    if goal not in parents:
        return {"path": [], "visited": visited, "steps": None, "battery": None}

    path = []
    cell = goal
    while cell is not None:
        path.append(cell)
        cell = parents[cell]
    path.reverse()

    return {
        "path": path,
        "visited": visited,
        "steps": len(path) - 1,
        "battery": sum(BATTERY_COST[grid[r][c]] for r, c in path[1:]),
    }


def bfs(grid, start, goal):
    queue = deque([start])
    parents = {start: None}
    visited = []

    while queue:
        cell = queue.popleft()
        visited.append(cell)

        if cell == goal:
            break

        for next_cell in neighbors(grid, cell):
            if next_cell not in parents:
                parents[next_cell] = cell
                queue.append(next_cell)

    return make_result(grid, parents, visited, goal)


def dijkstra(grid, start, goal):
    heap = [(0, start)]
    distances = {start: 0}
    parents = {start: None}
    visited = []

    while heap:
        cost, cell = heappop(heap)

        if cost != distances[cell]:
            continue

        visited.append(cell)
        if cell == goal:
            break

        for next_cell in neighbors(grid, cell):
            row, col = next_cell
            new_cost = cost + BATTERY_COST[grid[row][col]]

            if new_cost < distances.get(next_cell, float("inf")):
                distances[next_cell] = new_cost
                parents[next_cell] = cell
                heappush(heap, (new_cost, next_cell))

    return make_result(grid, parents, visited, goal)