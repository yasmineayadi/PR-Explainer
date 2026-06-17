export async function POST(request) {
    try {
      const { webhookUrl, prTitle, repo, prAuthor, changeType, prSummary, whatChangedShort, whatCouldBreakShort, whatToReviewShort, riskLevel, prUrl } = await request.json();
  
      if (!webhookUrl) {
        return Response.json({ error: "No webhook URL provided" }, { status: 400 });
      }
  
      const riskEmoji = riskLevel === "HIGH" ? "🔴" : riskLevel === "MEDIUM" ? "🟡" : "🟢";
  
      const message = {
        blocks: [
          {
            type: "header",
            text: {
              type: "plain_text",
              text: `PR Review: ${prTitle}`,
              emoji: true,
            },
          },
          {
            type: "context",
            elements: [
              {
                type: "mrkdwn",
                text: `*${repo}* · by ${prAuthor} · ${changeType}`,
              },
            ],
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: prSummary,
            },
          },
          { type: "divider" },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*🔵 What changed*\n${whatChangedShort}`,
            },
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*🟠 What could break* ${riskEmoji} ${riskLevel} risk\n${whatCouldBreakShort}`,
            },
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*🟢 What to review*\n${whatToReviewShort}`,
            },
          },
          { type: "divider" },
          {
            type: "actions",
            elements: [
              {
                type: "button",
                text: {
                  type: "plain_text",
                  text: "View PR on GitHub",
                  emoji: true,
                },
                url: prUrl,
                action_id: "view_pr",
              },
            ],
          },
        ],
      };
  
      const slackResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
  
      if (!slackResponse.ok) {
        return Response.json({ error: "Failed to send to Slack" }, { status: 500 });
      }
  
      return Response.json({ success: true });
    } catch (error) {
      console.error(error);
      return Response.json({ error: "Something went wrong" }, { status: 500 });
    }
  }