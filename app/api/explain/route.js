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

    const prompt = `You are a senior engineer reviewing a pull request. Based on the PR title, description, and code diff below, provide a structured analysis.

PR Title: ${prData.title}
PR Description: ${prData.body || "No description provided"}
PR Author: ${prData.user.login}
Repo: ${owner}/${repo}
Files changed: ${prData.changed_files}
Lines added: ${prData.additions}
Lines removed: ${prData.deletions}

Code diff:
${truncatedDiff}

Respond in exactly this format with no extra text:
CHANGE TYPE: [one of: Doc fix, Bug fix, New feature, Refactor, Performance, Security, Test, Dependency update]
PR SUMMARY: [one sentence explaining what this PR does and why, in plain English, mentioning the repo/product name]
WHAT CHANGED SHORT: [one sentence a product manager could understand, no jargon]
WHAT CHANGED DETAIL: [3 bullet points separated by • character, each 1 sentence, giving more context on what specifically changed and why it matters. Bold key technical terms with **term**]
RISK LEVEL: [one word only: LOW, MEDIUM, or HIGH — based on blast radius, how many systems are affected, and whether this touches auth, data, or core functionality]
WHAT COULD BREAK SHORT: [one sentence a CTO would care about, be specific about risk]
WHAT COULD BREAK DETAIL: [3 bullet points separated by • character, each 1 sentence, covering specific failure modes, edge cases, or dependencies affected. Bold key technical terms with **term**]
WHAT TO REVIEW SHORT: [the single most important thing a reviewer should check]
WHAT TO REVIEW DETAIL: [3 bullet points separated by • character, each 1 sentence, with concrete guidance on how to actually do the review. Bold key technical terms with **term**]`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].text;

    const extract = (key) => {
      const match = text.match(new RegExp(`${key}: (.+)`));
      return match ? match[1].trim() : "";
    };

    return Response.json({
      changeType: extract("CHANGE TYPE"),
      prSummary: extract("PR SUMMARY"),
      whatChangedShort: extract("WHAT CHANGED SHORT"),
      whatChangedDetail: extract("WHAT CHANGED DETAIL"),
      riskLevel: extract("RISK LEVEL"),
      whatCouldBreakShort: extract("WHAT COULD BREAK SHORT"),
      whatCouldBreakDetail: extract("WHAT COULD BREAK DETAIL"),
      whatToReviewShort: extract("WHAT TO REVIEW SHORT"),
      whatToReviewDetail: extract("WHAT TO REVIEW DETAIL"),
      prTitle: prData.title,
      prAuthor: prData.user.login,
      repo: `${owner}/${repo}`,
      filesChanged: prData.changed_files,
      additions: prData.additions,
      deletions: prData.deletions,
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}