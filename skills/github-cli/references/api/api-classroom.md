<!-- Generated from the API manifest and the command tree by pnpm generate. Do not edit. -->

# GitHub API: classroom

## `gthb api classroom assignments-accepted-assignments-list [options]`

- What: Closed - List accepted assignments for an assignment
- Call: `GET /assignments/{assignment_id}/accepted_assignments`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--assignment-id <value>` | yes | The unique identifier of the classroom assignment. |

## `gthb api classroom assignments-get [options]`

- What: Closed - Get an assignment
- Call: `GET /assignments/{assignment_id}`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--assignment-id <value>` | yes | The unique identifier of the classroom assignment. |

## `gthb api classroom assignments-grades-list [options]`

- What: Closed - Get assignment grades
- Call: `GET /assignments/{assignment_id}/grades`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--assignment-id <value>` | yes | The unique identifier of the classroom assignment. |

## `gthb api classroom classrooms-assignments-list [options]`

- What: Closed - List assignments for a classroom
- Call: `GET /classrooms/{classroom_id}/assignments`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--classroom-id <value>` | yes | The unique identifier of the classroom. |

## `gthb api classroom classrooms-get [options]`

- What: Closed - Get a classroom
- Call: `GET /classrooms/{classroom_id}`, effect: read, deprecated

| Flag | Required | What |
|---|---|---|
| `--classroom-id <value>` | yes | The unique identifier of the classroom. |

## `gthb api classroom classrooms-list`

- What: Closed - List classrooms
- Call: `GET /classrooms`, effect: read, deprecated
