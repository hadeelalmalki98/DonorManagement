namespace Deel;
using { cuid, managed, Currency } from '@sap/cds/common';

entity Donor : cuid, managed {
  name: String(100);
  email: String(100);
  phone: String(15);
  status: String(20);
  donorType: String(20);
  city: String(50);
  country: String(50);
  totalDonatedAmount: Decimal(15,2);
  Currency: Currency;
  totalDonationsCount: Integer;
  isRecurringDonor: Boolean;
  isHNI: Boolean;
  updatedAt: Timestamp;
  tier: Association to Tier;
  donorPersona: Association to DonorPersona;
    stateProvince: String(50);
  postalCode: String(20);
  address: String(255);
    // --- AI fields ---
  aiSummary            : String(1000);
  nextBestAction       : String(60);
  nextBestActionReason : String(300);
  nextBestActionAt     : Timestamp;
  sampleMessage        : String(2000);


}

entity Donation : cuid, managed {
  amount: Decimal(15,2);
  Currency: Currency;
  currencyCode: String(10);
  city: String(50);
  cause: String(100);
  donationDate: Date;
  donor: Association to Donor;
  campaign: Association to Campaign;
}

entity Campaign : cuid, managed {
  title: String(100);
  description: String(500);
  cause: String(100);
  city: String(50);
  country: String(50);
  startDate: Date;
  endDate: Date;
  goalAmount: Decimal(15,2);
  Currency: Currency;
  collectedAmount: Decimal(15,2);
  goalCurrency: String(10);
  targetDonorType: String(20);
  status: String(20);
}

entity Tier : cuid {
  title: String(100);
  minDonationAmount: Decimal(15,2);
  Currency: Currency;
}

entity DonorPersona : cuid {
  donor: String(100);
  summary: String(500);
  pattern: String(100);
  motivation: String(100);
  riskAssessment: String(100);
  communicationPreference: String(100);
  bestOutreachTime: Time;
}

