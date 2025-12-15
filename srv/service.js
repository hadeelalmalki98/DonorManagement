const cds = require("@sap/cds");
const donor_Ai_Summary = require("./handlers/donor_Ai_Summary");
const donor_NextBestAction = require("./handlers/donor_NextBestAction"); // إذا عندك ملفه

module.exports = async (srv) => {
  const { Donor } = srv.entities;

  // Bound Action على Donor
  srv.on("GenerateDonorSummary", Donor, async (req) => {
    return donor_Ai_Summary(req, srv); // ✅ مرري srv صراحة
  });

  // Bound Action على Donor (Next Best Action)
  srv.on("RecommendNextBestAction", Donor, async (req) => {
    return donor_NextBestAction(req, srv); // ✅ مرري srv صراحة
  });
};
