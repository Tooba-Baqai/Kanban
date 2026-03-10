# My App

A [TanStack Start](https://tanstack.com/start) application.

## Getting Started

```bash
bun install
bun --bun run dev
```

## Building For Production

```bash
bun --bun run build
```

## Testing

```bash
bun --bun run test
```

## Database

This project uses [Drizzle ORM](https://orm.drizzle.team/) with SQLite. Define your schema in `src/db/schema.ts`, then run:

```bash
bun run db:push    # Push schema to database
bun run db:studio  # Open Drizzle Studio
```

## Linting & Formatting

This project uses [Biome](https://biomejs.dev/):

```bash
bun --bun run lint
bun --bun run format
bun --bun run check
```
