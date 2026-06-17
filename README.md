# PR Explainer

> Paste a GitHub PR URL. Get an instant plain-English breakdown of what changed, what could break, and what to review — powered by Claude AI.

![PR Explainer Demo](demo.gif)

## Why I built this

Modern engineering teams are merging more code than ever — AI coding tools have increased pushed code volume by ~1.5x, but review quality hasn't kept up. PR Explainer is a lightweight tool that gives any reviewer — engineer, PM, or tech lead — an instant structured analysis of any public GitHub PR without having to read the diff themselves.

It's also a personal exploration of the problem space that tools like [Macroscope](https://macroscope.com) are solving at scale: making codebases legible to everyone on a software team.

## Features

- **Instant PR analysis** — fetches the real diff via GitHub API and runs it through Claude
- **Three-layer breakdown** — what changed (PM-friendly), what could break (CTO-friendly), what to review (engineer-friendly)
- **Risk level indicator** — LOW / MEDIUM / HIGH inferred from blast radius and affected systems
- **Expandable details** — bullet-pointed deep dives with bolded key terms and inline code formatting
- **Copy to clipboard** — copy any section instantly for Slack messages or PR comments
- **Send to Slack** — post the full analysis to any Slack channel via incoming webhook
- **Loading skeleton** — animated placeholder cards while analysis runs
- **Try an example** — pre-filled demo PR so anyone can see it in action immediately

## Tech stack

- [Next.js 15](https://nextjs.org) — App Router, API routes
- [Anthropic Claude API](https://anthropic.com) — `claude-sonnet-4-6` for analysis
- [GitHub REST API](https://docs.github.com/en/rest) — PR metadata and diff fetching
- [Tailwind CSS](https://tailwindcss.com) — styling
- [Slack Incoming Webhooks](https://api.slack.com/messaging/webhooks) — Slack integration

## Getting started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)
- A [GitHub personal access token](https://github.com/settings/tokens) with `public_repo` scope

### Installation

```bash
git clone https://github.com/yasmineayadi/PR-Explainer.git
cd PR-Explainer
npm install
```

### Environment setup

Create a `.env.local` file in the root:

```bash
ANTHROPIC_API_KEY=your_anthropic_api_key
GITHUB_TOKEN=your_github_personal_access_token
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Slack integration (optional)

To enable the Send to Slack feature:

1. Go to [api.slack.com/apps](https://api.slack.com/apps) and create a new app
2. Enable Incoming Webhooks
3. Add a webhook to your workspace and copy the URL
4. Paste the webhook URL into the Send to Slack field after analyzing a PR

## How it works

1. User pastes a public GitHub PR URL
2. The app fetches PR metadata and the raw diff via GitHub API
3. The diff is truncated to 8000 characters and sent to Claude with a structured prompt
4. Claude returns a six-part analysis: short and detailed versions of what changed, what could break, and what to review — plus a change type label and risk level
5. The UI renders the analysis with expandable detail sections, inline code formatting, and copy buttons

## Example output

Paste any public GitHub PR or click **Try an example** on the homepage.

## Limitations

- Only works with public GitHub repositories
- Diff is truncated at 8000 characters for very large PRs
- Requires your own API keys to run locally

## License

MIT
