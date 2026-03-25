import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import axios from "axios";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/__via/telemetry", (req, res) => {
  const logDir = "/var/log/via";
  fs.mkdirSync(logDir, { recursive: true });
  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const event of events) {
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(path.join(logDir, "telemetry.jsonl"), line);
    if (event.type === "error" || (event.type === "console" && event.level === "error")) {
      fs.appendFileSync(path.join(logDir, "errors.jsonl"), line);
    }
  }
  res.json({ ok: true });
});

const slackClient = axios.create({
  baseURL: "https://slack.com/api",
  timeout: 10000,
});

const SAMPLE_STARWARS_DATA = {
  connected: false,
  workspace: "Slack not connected",
  generatedAt: new Date().toISOString(),
  channels: [
    {
      id: "demo-1",
      name: "rebel-command",
      topic: "Mission updates and battle plans",
      messageCount: 2,
      messages: [
        {
          id: "demo-1-1",
          text: "Squadron report: all systems green on the Y-wing fleet.",
          username: "Leia Organa",
          ts: "1711372800.000000",
        },
        {
          id: "demo-1-2",
          text: "Intel confirms Imperial patrol routes shifted at sunrise.",
          username: "Mon Mothma",
          ts: "1711369200.000000",
        },
      ],
    },
    {
      id: "demo-2",
      name: "cantina-social",
      topic: "Off-duty chatter",
      messageCount: 2,
      messages: [
        {
          id: "demo-2-1",
          text: "Who left a droid charging station in the main hall?",
          username: "Han Solo",
          ts: "1711365600.000000",
        },
        {
          id: "demo-2-2",
          text: "New playlist uploaded for tonight's celebration.",
          username: "Lando Calrissian",
          ts: "1711363800.000000",
        },
      ],
    },
  ],
};

async function slackGet(token, endpoint, params = {}) {
  const response = await slackClient.get(endpoint, {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.data?.ok) {
    const error = new Error(response.data?.error || "Slack API error");
    error.code = response.data?.error;
    throw error;
  }
  return response.data;
}

app.get("/api/slack/overview", async (req, res) => {
  const token = process.env.SLACK_BOT_TOKEN || process.env.SLACK_USER_TOKEN;
  if (!token) {
    res.status(200).json({
      ...SAMPLE_STARWARS_DATA,
      guidance:
        "Set SLACK_BOT_TOKEN or SLACK_USER_TOKEN in the server environment to load live Slack messages.",
    });
    return;
  }

  try {
    const [team, usersResult, channelsResult] = await Promise.all([
      slackGet(token, "/team.info"),
      slackGet(token, "/users.list"),
      slackGet(token, "/conversations.list", {
        types: "public_channel,private_channel",
        limit: 12,
        exclude_archived: true,
      }),
    ]);

    const userMap = new Map(
      (usersResult.members || []).map((member) => [
        member.id,
        member.profile?.display_name || member.real_name || member.name || "Unknown",
      ])
    );

    const channels = channelsResult.channels || [];
    const historyResults = await Promise.all(
      channels.slice(0, 6).map((channel) =>
        slackGet(token, "/conversations.history", {
          channel: channel.id,
          limit: 8,
        }).catch(() => ({ messages: [] }))
      )
    );

    const formattedChannels = channels.slice(0, 6).map((channel, index) => {
      const messages = (historyResults[index].messages || [])
        .filter((message) => message.type === "message" && !message.subtype)
        .map((message) => ({
          id: message.client_msg_id || message.ts,
          text: message.text || "(no text content)",
          username: userMap.get(message.user) || "Unknown teammate",
          ts: message.ts,
        }));

      return {
        id: channel.id,
        name: channel.name,
        topic: channel.topic?.value || "No channel topic yet.",
        messageCount: messages.length,
        messages,
      };
    });

    res.json({
      connected: true,
      workspace: team.team?.name || "Slack Workspace",
      generatedAt: new Date().toISOString(),
      channels: formattedChannels,
    });
  } catch (error) {
    console.error("Slack fetch error:", error.message);
    res.status(500).json({
      connected: false,
      error: "Unable to load Slack data. Check token scopes and workspace permissions.",
      details: error.code || error.message,
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express listening on :${PORT}`));
