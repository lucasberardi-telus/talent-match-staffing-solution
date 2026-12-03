#!/usr/bin/env node
// Pre-push hook: the full repository gate from AGENTS.md, whatever changed.
// Called by .githooks/pre-push. Skip once with `git push --no-verify`.
import { fullGate, runChecks } from './checks.mjs';

process.exit(runChecks(fullGate(), { hook: 'pre-push' }).ok ? 0 : 1);
