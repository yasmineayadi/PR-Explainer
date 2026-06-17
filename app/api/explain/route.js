import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  try {
    const { prUrl } = await request.json();

    const match = prUrl.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
    if (!match) {
      return Response.json({ error: "Invalid GitHub PR URL" }, { status: 400 });
    }

    const [, owner, repo, prNumber] = match;

    const headers = {
      Accept: "application/vnd.github.v3+json",
      Authorization: `token ${process.env.GITHUB_TOKEN}`,
    };

    const prResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`,
      { headers }
    );

    if (!prResponse.ok) {
      return Response.json({ error: "PR not found" }, { status: 404 });
    }

    const prData = await prResponse.json();

    const diffResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`,
      {
        headers: {
          ...headers,
          Accept: "application/vnd.github.v3.diff",
        },
      }
    );

    const diff = await diffResponse.text();
    const truncatedDiff = diff.slice(0, 8000);

    const prompt = `You are a senior engineer reviewing a pull request. Based on the PR title, description, and code diff below, provide exactly three things:

1. WHAT CHANGED: One sentence a product manager could understand. No jargon.
2. WHAT COULD BREAK: One sentence a CTO would care about. Be specific about risk.
3. WHAT TO REVIEW: The single most important thing a code reviewer should check before approving.

PR Title: ${prData.title}
PR Description: ${prData.body || "No description provided"}
PR Author: ${prData.user.login}
Files changed: ${prData.changed_files}
Lines added: ${prData.additions}
Lines removed: ${prData.deletions}

Code diff:
${truncatedDiff}

Respond in exactly this format:
WHAT CHANGED: [your answer]
WHAT COULD BREAK: [your answer]
WHAT TO REVIEW: [your answer]`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].text;

    const whatChanged = text.match(/WHAT CHANGED: (.+)/)?.[1] || "";
    const whatCouldBreak = text.match(/WHAT COULD BREAK: (.+)/)?.[1] || "";
    const whatToReview = text.match(/WHAT TO REVIEW: (.+)/)?.[1] || "";

    return Response.json({
      whatChanged,
      whatCouldBreak,
      whatToReview,
      prTitle: prData.title,
      prAuthor: prData.user.login,
      filesChanged: prData.changed_files,
      additions: prData.additions,
      deletions: prData.deletions,
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}