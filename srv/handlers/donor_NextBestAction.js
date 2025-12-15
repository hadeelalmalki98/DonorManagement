const cds = require("@sap/cds");
const { OrchestrationClient } = require("@sap-ai-sdk/orchestration");
const { SELECT, UPDATE } = cds.ql;

async function generateSampleMessage(prompt) {
  const client = new OrchestrationClient({
    promptTemplating: {
      model: { name: "gpt-4o", params: { temperature: 0.7, max_tokens: 180 } }
    }
  });

  const res = await client.chatCompletion({
    messages: [
      {
        role: "system",
        content:
          "You write short, natural donor messages for nonprofits. " +
          "Tone: warm, professional, human. No emojis. No markdown."
      },
      { role: "user", content: prompt }
    ]
  });

  const text =
    res?.choices?.[0]?.message?.content ??
    res?.getContent?.() ??
    null;

  return typeof text === "string" ? text.trim() : null;
}

function monthDiff(now, then) {
  return Math.max(0, Math.round((now - then) / (1000 * 60 * 60 * 24 * 30)));
}

function formatMessage(body) {
  if (!body) return body;

  const greeting = "Dear Supporter,";
  const signature = "Warm regards,\nDeel Donor Management Team";

  const cleaned = body
    .replace(/^(hi|hello|dear)[^\n]*\n?/i, "")
    .replace(/(warm regards|best regards|sincerely)[\s\S]*$/i, "")
    .trim();

  return `${greeting}\n\n${cleaned}\n\n${signature}`;
}

module.exports = async function (req, srv) {
  const tx = cds.tx(req);

  const donorID = req?.params?.[0]?.ID;
  if (!donorID) return req.reject(400, "Missing donor ID");

  // ✅ draft-safe: نفس الـ instance اللي UI مربوط عليه
  const donor = await tx.run(
    SELECT.one.from(req.subject).columns("ID", "isHNI", "isRecurringDonor", "Currency_code")
  );
  if (!donor) return req.reject(404, "Donor not found");

  const { Donation } = srv.entities;

  const donations = await tx.run(
    SELECT.from(Donation)
      .columns("amount", "donationDate", "cause", "campaign_ID")
      .where({ donor_ID: donorID })
      .orderBy("donationDate desc")
  );

  const now = new Date();
  const donationsCount = donations.length;
  const currency = donor.Currency_code || "USD";

  let nextBestAction = "";
  let reason = "";
  let sampleMessage = "";

  const recentLines = donations.slice(0, 2).map((d) => {
    const parts = [];
    if (d.amount != null) parts.push(`${Number(d.amount)} ${currency}`);
    if (d.cause) parts.push(`towards ${d.cause}`);
    if (d.campaign_ID) parts.push(`(campaign ${d.campaign_ID})`);
    if (d.donationDate) parts.push(`on ${new Date(d.donationDate).toISOString().slice(0, 10)}`);
    return `- ${parts.join(" ")}`;
  });
  const recentHistory = recentLines.length ? recentLines.join("\n") : "- No previous donations";

  if (donationsCount > 0) {
    const last = donations[0];
    const lastDate = last.donationDate ? new Date(last.donationDate) : null;
    const daysSinceLast = lastDate ? Math.floor((now - lastDate) / (1000 * 60 * 60 * 24)) : null;
    const monthsSinceLast = lastDate ? monthDiff(now, lastDate) : null;

    if (daysSinceLast !== null && daysSinceLast <= 7) {
      nextBestAction = "Send a thank-you email referencing the most recent donation";
      reason =
        "A recent donation was just made. A timely thank-you strengthens the relationship.";

      const prompt =
        `Write a short thank-you email (4–6 sentences).\n` +
        `Facts (use only these):\n${recentHistory}\n` +
        `Rules: warm + professional, mention the most recent gift, no emojis, no promises.\n`;

      sampleMessage = (await generateSampleMessage(prompt)) || "";
      if (!sampleMessage) {
        sampleMessage =
          `Subject: Thank you for your recent support\n\n` +
          `Thank you for your recent contribution. We truly appreciate your support and the impact it helps create.\n` +
          `Warm regards,\nDeel Donor Management Team`;
      }
    } else if (donor.isHNI) {
      nextBestAction = "Call the donor to discuss a relevant upcoming project";
      reason =
        "The donor is classified as HNI. A direct relationship conversation is the best next step.";

      const prompt =
        `Write a short call opening script (4–6 lines).\n` +
        `Facts:\n${recentHistory}\n` +
        `Goal: re-engage, reference past support, ask about priorities.\n` +
        `Rules: no emojis, no pressure, no promises.\n`;

      sampleMessage = (await generateSampleMessage(prompt)) || "";
      if (!sampleMessage) {
        sampleMessage =
          `Call opener:\n` +
          `“Hi — thank you again for your past support. It has made a real difference.\n` +
          `I’d love to hear what matters most to you right now so we can stay aligned.\n` +
          `Would you have a few minutes this week for a quick call?”`;
      }
    } else if (donor.isRecurringDonor) {
      nextBestAction = "Send a renewal or continuation reminder";
      reason =
        "The donor has supported on a recurring basis. A gentle reminder helps maintain continuity.";

      const prompt =
        `Write a polite renewal reminder email (4–6 sentences).\n` +
        `Facts:\n${recentHistory}\n` +
        `Rules: low pressure, appreciative, no guilt language, no emojis.\n`;

      sampleMessage = (await generateSampleMessage(prompt)) || "";
      if (!sampleMessage) {
        sampleMessage =
          `Subject: A quick follow-up\n\n` +
          `I hope you’re doing well. Thank you again for your continued support.\n` +
          `If you’d like to continue your giving, we can make it easy — and if your priorities changed, we understand.\n\n` +
          `Warm regards,\nDeel Donor Management Team`;
      }
    } else if (monthsSinceLast !== null && monthsSinceLast >= 6) {
      nextBestAction = "Send a friendly check-in email referencing past support";
      reason =
        "It has been some time since the last donation. A light check-in reopens the relationship.";

      const prompt =
        `Write a friendly check-in email (4–6 sentences).\n` +
        `Facts:\n${recentHistory}\n` +
        `Rules: no ask, relationship-building only, no emojis.\n`;

      sampleMessage = (await generateSampleMessage(prompt)) || "";
      if (!sampleMessage) {
        sampleMessage =
          `Subject: Checking in\n\n` +
          `I hope you’ve been well. I wanted to say thank you again for your past support.\n` +
          `If you’re open to it, I’d love to hear what you care most about right now.\n\n` +
          `Warm regards,\nDeel Donor Management Team`;
      }
    } else {
      nextBestAction = "Send a thank-you note to maintain momentum";
      reason =
        "A thoughtful note keeps the relationship warm and consistent.";

      const prompt =
        `Write a short thank-you note (3–5 sentences).\nFacts:\n${recentHistory}\nRules: warm, specific, no emojis.\n`;

      sampleMessage = (await generateSampleMessage(prompt)) || "";
      if (!sampleMessage) {
        sampleMessage =
          `Thank you again for your support. Your generosity helps us keep moving important work forward.\n` +
          `We truly appreciate having you with us.`;
      }
    }
  } else {
    nextBestAction = "Send a welcome email and request donor preferences";
    reason =
      "There is no donation history yet. Introduce the organization and learn donor interests.";

    const prompt =
      `Write a welcome email (4–6 sentences) to a new donor.\n` +
      `Goal: thank them and ask what causes they care about.\n` +
      `Rules: warm + professional, no emojis.\n`;

    sampleMessage = (await generateSampleMessage(prompt)) || "";
    if (!sampleMessage) {
      sampleMessage =
        `Subject: Welcome — and thank you\n\n` +
        `Thank you for connecting with us. We’re grateful to have you in our community.\n` +
        `What causes matter most to you? This helps us keep updates relevant.\n\n` +
        `Warm regards,\nDeel Donor Management Team`;
    }
  }

  await tx.run(
    UPDATE(req.subject).set({
      nextBestAction,
      nextBestActionReason: reason,
      sampleMessage: formatMessage(sampleMessage),
      nextBestActionAt: now.toISOString()
    })
  );

  const updated = await tx.run(
    SELECT.one.from(req.subject).columns(
      "ID",
      "nextBestAction",
      "nextBestActionReason",
      "sampleMessage",
      "nextBestActionAt"
    )
  );

  return updated;
};
