# Apply the Admin quality fixes

Extract this patch ZIP into the root of your existing `avasri-admin` project, allowing the listed files to be overwritten. It does not replace `.env.local`, `node_modules`, or your `.git` directory.

Then run:

```bash
npm run typecheck
npm run lint
npm run test:run
npm run build
```

The typecheck script regenerates Next.js route types before compiling. Stop any running Next.js dev server before running it so the dev server does not regenerate its type folder at the same time.

No new package dependency was added, so `package-lock.json` does not need to change and `npm ci` is not required just to apply this patch.
