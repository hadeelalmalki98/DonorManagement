const cds = require("@sap/cds");
const { OrchestrationClient } = require("@sap-ai-sdk/orchestration");
const { SELECT, UPDATE } = cds.ql;

function monthToSeason(month) {
  if ([11, 0, 1].includes(month)) return "winter";
  if ([2, 3, 4].includes(month)) return "spring";
  if ([5, 6, 7].includes(month)) return "summer";
  return "autumn";
}

function extractText(resp) {
  // ✅ يغطي أكثر من شكل للـ SDK
  return (
    resp?.choices?.[0]?.message?.content ??
    resp?.choices?.[0]?.content ??
    resp?.getContent?.() ??
    resp?.data?.choices?.[0]?.message?.content ??
    null
  );
}

async function callGenAIHub(messages) {
  const client = new OrchestrationClient({
    promptTemplating: {
      model: {
        name: "gpt-4o",
        params: { temperature: 0.2, max_tokens: 120 }
      }
    }
  });

  const resp = await client.chatCompletion({ messages });
  const text = extractText(resp);
  return text && String(text).trim() ? String(text).trim() : null;
}

module.exports = async function (req, srv) {
  try {
    const donorID = req?.params?.[0]?.ID;
    if (!donorID) return req.reject(400, "Missing donor ID context for bound action.");

    // ✅ entities من srv (الخدمة الفعلية deelSrv)
    const { Donor, Donation } = srv.entities;

    const donor = await SELECT.one.from(Donor).where({ ID: donorID });
    if (!donor) return req.reject(404, "Donor not found.");

    const donations = await SELECT.from(Donation)
      .where({ donor_ID: donorID })
      .columns("amount", "donationDate")
      .orderBy("donationDate asc");

    // لو ما فيه تبرعات
    if (!donations?.length) {
      await UPDATE(Donor).set({ aiSummary: "No donations recorded yet for this donor." }).where({ ID: donorID });
      return SELECT.one.from(Donor).where({ ID: donorID });
    }

    const first = new Date(donations[0].donationDate);
    const last  = new Date(donations[donations.length - 1].donationDate);
    const now   = new Date();

    const yearsSpan = Math.max(1, Math.round((last - first) / (1000 * 60 * 60 * 24 * 365)));
    const monthsSinceLast = Math.max(0, Math.round((now - last) / (1000 * 60 * 60 * 24 * 30)));
    const totalAmount = donations.reduce((s, d) => s + (Number(d.amount) || 0), 0);

    const seasonCount = {};
    for (const d of donations) {
      const dt = new Date(d.donationDate);
      const season = monthToSeason(dt.getMonth());
      seasonCount[season] = (seasonCount[season] || 0) + 1;
    }
    const topSeason =
      Object.entries(seasonCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "various seasons";

    const currency = donor?.Currency_code || donor?.Currency || "USD";

    const messages = [{
      role: "user",
      content:
        `Write a concise 1–2 sentence donor summary. Use ONLY these facts; do not invent anything.\n` +
        `Facts:\n` +
        `- Total donated: ${totalAmount} ${currency}\n` +
        `- Donations count: ${donations.length}\n` +
        `- Donation history span: ~${yearsSpan} years\n` +
        `- Most common season: ${topSeason}\n` +
        `- Months since last donation: ~${monthsSinceLast} months\n` +
        `Return plain text only.`
    }];

    // ✅ AI Hub call
    let summary;
    try {
      summary = await callGenAIHub(messages);
    } catch (e) {
      summary = `AI failed: ${e?.message || "unknown error"}`;
    }

    if (!summary) summary = "AI returned empty response.";

    await UPDATE(Donor).set({ aiSummary: summary }).where({ ID: donorID });
    return SELECT.one.from(Donor).where({ ID: donorID });

  } catch (e) {
    return req.reject(500, e?.message || "Server error");
  }
};
