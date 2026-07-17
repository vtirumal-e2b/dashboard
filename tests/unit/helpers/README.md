# Unit test helpers

Shared utilities for the unit tests in `tests/unit`. Keep these focused on test
setup and assertions that are reused across multiple test files.

Import them with a relative path from a test file, e.g.:

```ts
import { requireTimezone } from './helpers/timezone'
```

## Available helpers

- `timezone.ts` — `requireTimezone(value)`: parses a timezone string and throws
  if it is invalid, returning a non-nullable `Timezone`.
