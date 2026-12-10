# Documentation and setup guides for NVIDIA AI API key configuration

The change adds comprehensive documentation to help users properly set up their NVIDIA AI API key for both local development and Vercel deployments. This addresses the reported error where the API key was not found in the environment server, preventing question generation in the Python learning game.

The approach focuses on documentation rather than code changes, providing step-by-step guides for obtaining an NVIDIA AI API key (which is free), setting up local environment files, and configuring Vercel environment variables for production deployments. The commit messages confirm that after applying these instructions, the API successfully retrieved 23 models.

**Watch for:** The solution documents the workflow but doesn't modify the environment reading implementation itself, which continues to rely on `process.env` in Vercel Edge runtime.

**Verdict**: APPROVED

## High-level view

The documentation establishes a clear path from zero to functional API key: it guides users through getting a free key from NVIDIA's developer portal, setting up local development with `.env.local`, and configuring production deployments on Vercel's environment variables dashboard. Each troubleshooting scenario mentioned in the original error—missing key locally, missing key in Vercel, invalid or expired key—now has a corresponding resolution step.

The environment variable reading mechanism in the code remains unchanged; it correctly throws a descriptive error when `NVIDIA_API_KEY` is absent and successfully authenticates when present, as verified by the 23 models retrieved during testing. The documentation fills the knowledge gap that was causing the error, not by changing how keys are read but by ensuring users know where and how to provide them.

<details>
<summary>Issues (0)</summary>

No issues requiring changes.

</details>

<details>
<summary>Details</summary>

### Documentation coverage for environment variable setup

The README.md and SETUP.md files provide complete coverage of the environment variable lifecycle. For local development, users create `.env.local` with their NVIDIA API key. For Vercel deployments, the guide walks through the Settings → Environment Variables interface, showing exactly where to add the `NVIDIA_API_KEY` variable with production scope. The documentation anticipates common failure modes: it reminds users to restart the dev server after editing `.env.local`, validates that the build logs show no API key errors, and provides the NVIDIA API keys portal URL for checking key validity.

The testing note in the commit message—"Successfully tested NVIDIA API connection with provided key (23 models retrieved)"—confirms the documented approach works end-to-end. The documentation doesn't just describe abstract steps; it reflects a verified workflow that resolves the original "API key not found" error.

### Error messaging and user guidance alignment

The error message in `api/_lib/nvidia.ts`—"NVIDIA_API_KEY belum diatur di environment server. Tambahkan di Vercel (Settings → Environment Variables) atau file .env.local untuk development."—now matches the documentation's instructions exactly. When users encounter this error, they can follow the same terminology ("Settings → Environment Variables", ".env.local") from the error message directly to the setup guides. This consistency eliminates translation friction between the error state and the resolution path.

</details>

## File map

- `README.md` – Comprehensive setup guide covering local development, Vercel deployment, troubleshooting, and project structure (164 lines added)
- `SETUP.md` – Quick reference guide for getting started with NVIDIA API key setup (45 lines added)
- `.env.local` – Environment template file with placeholder for NVIDIA_API_KEY (untracked, created as part of the setup process)

Full diff available via `git diff main...HEAD` in the worktree directory.
