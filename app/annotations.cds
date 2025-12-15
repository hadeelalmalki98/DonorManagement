using { deelSrv } from '../srv/service.cds';

annotate deelSrv.Donor with @UI.HeaderInfo: { TypeName: 'Donor', TypeNamePlural: 'Donors' };
annotate deelSrv.Donor with {
  tier @Common.ValueList: {
    CollectionPath: 'Tier',
    Parameters    : [
      {
        $Type            : 'Common.ValueListParameterInOut',
        LocalDataProperty: tier_ID, 
        ValueListProperty: 'ID'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'title'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'minDonationAmount'
      },
    ],
  }
};
annotate deelSrv.Donor with {
  donorPersona @Common.ValueList: {
    CollectionPath: 'DonorPersona',
    Parameters    : [
      {
        $Type            : 'Common.ValueListParameterInOut',
        LocalDataProperty: donorPersona_ID, 
        ValueListProperty: 'ID'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'donor'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'summary'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'pattern'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'motivation'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'riskAssessment'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'communicationPreference'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'bestOutreachTime'
      },
    ],
  }
};
annotate deelSrv.Donor with @UI.DataPoint #name: {
  Value: name,
  Title: 'Name',
};
annotate deelSrv.Donor with {
  name @title: 'Name';
  email @title: 'Email';
  phone @title: 'Phone';
  status @title: 'Status';
  donorType @title: 'Donor Type';
  city @title: 'City';
  country @title: 'Country';
  totalDonatedAmount @title: 'Total Donated Amount';
  totalDonationsCount @title: 'Total Donations Count';
  isRecurringDonor @title: 'Is Recurring Donor';
  isHNI @title: 'Is HNI';
  updatedAt @title: 'Updated At';
  createdAt @title: 'Created At';
  createdBy @title: 'Created By';
  modifiedAt @title: 'Modified At';
  modifiedBy @title: 'Modified By'
};

annotate deelSrv.Donor with {
  totalDonatedAmount @Measures.ISOCurrency: Currency_code
};

annotate deelSrv.Donor with @UI.LineItem: [
 { $Type: 'UI.DataField', Value: name },
 { $Type: 'UI.DataField', Value: email },
 { $Type: 'UI.DataField', Value: phone },
 { $Type: 'UI.DataField', Value: status },
 { $Type: 'UI.DataField', Value: donorType },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: country },
 { $Type: 'UI.DataField', Value: totalDonatedAmount },
 { $Type: 'UI.DataField', Value: totalDonationsCount },
 { $Type: 'UI.DataField', Value: isRecurringDonor },
 { $Type: 'UI.DataField', Value: isHNI },
 { $Type: 'UI.DataField', Value: updatedAt },
    { $Type: 'UI.DataField', Label: 'Tier', Value: tier_ID },
    { $Type: 'UI.DataField', Label: 'Donor Persona', Value: donorPersona_ID }
];

annotate deelSrv.Donor with @UI.FieldGroup #Main: {
  $Type: 'UI.FieldGroupType', Data: [
 { $Type: 'UI.DataField', Value: name },
 { $Type: 'UI.DataField', Value: email },
 { $Type: 'UI.DataField', Value: phone },
 { $Type: 'UI.DataField', Value: status },
 { $Type: 'UI.DataField', Value: donorType },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: country },
 { $Type: 'UI.DataField', Value: totalDonatedAmount },
 { $Type: 'UI.DataField', Value: totalDonationsCount },
 { $Type: 'UI.DataField', Value: isRecurringDonor },
 { $Type: 'UI.DataField', Value: isHNI },
 { $Type: 'UI.DataField', Value: updatedAt },
 { $Type: 'UI.DataField', Value: createdAt },
 { $Type: 'UI.DataField', Value: createdBy },
 { $Type: 'UI.DataField', Value: modifiedAt },
 { $Type: 'UI.DataField', Value: modifiedBy },
    { $Type: 'UI.DataField', Label: 'Tier', Value: tier_ID },
    { $Type: 'UI.DataField', Label: 'Donor Persona', Value: donorPersona_ID }
  ]
};

annotate deelSrv.Donor with {
  tier @Common.Label: 'Tier';
  donorPersona @Common.Label: 'Donor Persona'
};

annotate deelSrv.Donor with @UI.HeaderFacets: [
 { $Type : 'UI.ReferenceFacet', Target : '@UI.DataPoint#name' }
];

annotate deelSrv.Donor with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' }
];

annotate deelSrv.Donor with @UI.SelectionFields: [
  tier_ID,
  donorPersona_ID
];

annotate deelSrv.Donation with @UI.HeaderInfo: { TypeName: 'Donation', TypeNamePlural: 'Donations' };
annotate deelSrv.Donation with {
  donor @Common.ValueList: {
    CollectionPath: 'Donor',
    Parameters    : [
      {
        $Type            : 'Common.ValueListParameterInOut',
        LocalDataProperty: donor_ID, 
        ValueListProperty: 'ID'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'name'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'email'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'phone'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'status'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'donorType'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'city'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'country'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'totalDonatedAmount'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'totalDonationsCount'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'isRecurringDonor'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'isHNI'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'updatedAt'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'createdAt'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'createdBy'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'modifiedAt'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'modifiedBy'
      },
    ],
  }
};
annotate deelSrv.Donation with {
  campaign @Common.ValueList: {
    CollectionPath: 'Campaign',
    Parameters    : [
      {
        $Type            : 'Common.ValueListParameterInOut',
        LocalDataProperty: campaign_ID, 
        ValueListProperty: 'ID'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'title'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'description'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'cause'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'city'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'country'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'startDate'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'endDate'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'goalAmount'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'collectedAmount'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'goalCurrency'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'targetDonorType'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'status'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'createdAt'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'createdBy'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'modifiedAt'
      },
      {
        $Type            : 'Common.ValueListParameterDisplayOnly',
        ValueListProperty: 'modifiedBy'
      },
    ],
  }
};
annotate deelSrv.Donation with {
  amount @title: 'Amount';
  currencyCode @title: 'Currency Code';
  city @title: 'City';
  cause @title: 'Cause';
  donationDate @title: 'Donation Date';
  createdAt @title: 'Created At';
  createdBy @title: 'Created By';
  modifiedAt @title: 'Modified At';
  modifiedBy @title: 'Modified By'
};

annotate deelSrv.Donation with {
  amount @Measures.ISOCurrency: Currency_code
};

annotate deelSrv.Donation with @UI.LineItem: [
 { $Type: 'UI.DataField', Value: amount },
 { $Type: 'UI.DataField', Value: currencyCode },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: cause },
 { $Type: 'UI.DataField', Value: donationDate },
    { $Type: 'UI.DataField', Label: 'Donor', Value: donor_ID },
    { $Type: 'UI.DataField', Label: 'Campaign', Value: campaign_ID }
];

annotate deelSrv.Donation with @UI.FieldGroup #Main: {
  $Type: 'UI.FieldGroupType', Data: [
 { $Type: 'UI.DataField', Value: amount },
 { $Type: 'UI.DataField', Value: currencyCode },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: cause },
 { $Type: 'UI.DataField', Value: donationDate },
 { $Type: 'UI.DataField', Value: createdAt },
 { $Type: 'UI.DataField', Value: createdBy },
 { $Type: 'UI.DataField', Value: modifiedAt },
 { $Type: 'UI.DataField', Value: modifiedBy },
    { $Type: 'UI.DataField', Label: 'Donor', Value: donor_ID },
    { $Type: 'UI.DataField', Label: 'Campaign', Value: campaign_ID }
  ]
};

annotate deelSrv.Donation with {
  donor @Common.Label: 'Donor';
  campaign @Common.Label: 'Campaign'
};

annotate deelSrv.Donation with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' }
];

annotate deelSrv.Donation with @UI.SelectionFields: [
  donor_ID,
  campaign_ID
];

annotate deelSrv.Campaign with @UI.HeaderInfo: { TypeName: 'Campaign', TypeNamePlural: 'Campaigns' };
annotate deelSrv.Campaign with @UI.DataPoint #title: {
  Value: title,
  Title: 'Title',
};
annotate deelSrv.Campaign with {
  title @title: 'Title';
  description @title: 'Description';
  cause @title: 'Cause';
  city @title: 'City';
  country @title: 'Country';
  startDate @title: 'Start Date';
  endDate @title: 'End Date';
  goalAmount @title: 'Goal Amount';
  collectedAmount @title: 'Collected Amount';
  goalCurrency @title: 'Goal Currency';
  targetDonorType @title: 'Target Donor Type';
  status @title: 'Status';
  createdAt @title: 'Created At';
  createdBy @title: 'Created By';
  modifiedAt @title: 'Modified At';
  modifiedBy @title: 'Modified By'
};

annotate deelSrv.Campaign with {
  goalAmount @Measures.ISOCurrency: Currency_code;
  collectedAmount @Measures.ISOCurrency: Currency_code
};

annotate deelSrv.Campaign with @UI.LineItem: [
 { $Type: 'UI.DataField', Value: title },
 { $Type: 'UI.DataField', Value: description },
 { $Type: 'UI.DataField', Value: cause },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: country },
 { $Type: 'UI.DataField', Value: startDate },
 { $Type: 'UI.DataField', Value: endDate },
 { $Type: 'UI.DataField', Value: goalAmount },
 { $Type: 'UI.DataField', Value: collectedAmount },
 { $Type: 'UI.DataField', Value: goalCurrency },
 { $Type: 'UI.DataField', Value: targetDonorType },
 { $Type: 'UI.DataField', Value: status }
];

annotate deelSrv.Campaign with @UI.FieldGroup #Main: {
  $Type: 'UI.FieldGroupType', Data: [
 { $Type: 'UI.DataField', Value: title },
 { $Type: 'UI.DataField', Value: description },
 { $Type: 'UI.DataField', Value: cause },
 { $Type: 'UI.DataField', Value: city },
 { $Type: 'UI.DataField', Value: country },
 { $Type: 'UI.DataField', Value: startDate },
 { $Type: 'UI.DataField', Value: endDate },
 { $Type: 'UI.DataField', Value: goalAmount },
 { $Type: 'UI.DataField', Value: collectedAmount },
 { $Type: 'UI.DataField', Value: goalCurrency },
 { $Type: 'UI.DataField', Value: targetDonorType },
 { $Type: 'UI.DataField', Value: status },
 { $Type: 'UI.DataField', Value: createdAt },
 { $Type: 'UI.DataField', Value: createdBy },
 { $Type: 'UI.DataField', Value: modifiedAt },
 { $Type: 'UI.DataField', Value: modifiedBy }
  ]
};

annotate deelSrv.Campaign with @UI.HeaderFacets: [
 { $Type : 'UI.ReferenceFacet', Target : '@UI.DataPoint#title' }
];

annotate deelSrv.Campaign with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' }
];

annotate deelSrv.Tier with @UI.HeaderInfo: { TypeName: 'Tier', TypeNamePlural: 'Tiers' };
annotate deelSrv.Tier with {
  title @title: 'Title';
  minDonationAmount @title: 'Min Donation Amount'
};

annotate deelSrv.Tier with {
  minDonationAmount @Measures.ISOCurrency: Currency_code
};

annotate deelSrv.Tier with @UI.LineItem: [
 { $Type: 'UI.DataField', Value: title },
 { $Type: 'UI.DataField', Value: minDonationAmount }
];

annotate deelSrv.Tier with @UI.FieldGroup #Main: {
  $Type: 'UI.FieldGroupType', Data: [
 { $Type: 'UI.DataField', Value: title },
 { $Type: 'UI.DataField', Value: minDonationAmount }
  ]
};

annotate deelSrv.Tier with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' }
];

annotate deelSrv.DonorPersona with @UI.HeaderInfo: { TypeName: 'Donor Persona', TypeNamePlural: 'Donor Personas' };
annotate deelSrv.DonorPersona with {
  donor @title: 'Donor';
  summary @title: 'Summary';
  pattern @title: 'Pattern';
  motivation @title: 'Motivation';
  riskAssessment @title: 'Risk Assessment';
  communicationPreference @title: 'Communication Preference';
  bestOutreachTime @title: 'Best Outreach Time'
};

annotate deelSrv.DonorPersona with @UI.LineItem: [
 { $Type: 'UI.DataField', Value: donor },
 { $Type: 'UI.DataField', Value: summary },
 { $Type: 'UI.DataField', Value: pattern },
 { $Type: 'UI.DataField', Value: motivation },
 { $Type: 'UI.DataField', Value: riskAssessment },
 { $Type: 'UI.DataField', Value: communicationPreference },
 { $Type: 'UI.DataField', Value: bestOutreachTime }
];

annotate deelSrv.DonorPersona with @UI.FieldGroup #Main: {
  $Type: 'UI.FieldGroupType', Data: [
 { $Type: 'UI.DataField', Value: donor },
 { $Type: 'UI.DataField', Value: summary },
 { $Type: 'UI.DataField', Value: pattern },
 { $Type: 'UI.DataField', Value: motivation },
 { $Type: 'UI.DataField', Value: riskAssessment },
 { $Type: 'UI.DataField', Value: communicationPreference },
 { $Type: 'UI.DataField', Value: bestOutreachTime }
  ]
};

annotate deelSrv.DonorPersona with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' }
];

// ---------------------------
// Donor AI Buttons + Sections
// ---------------------------

annotate deelSrv.Donor with @UI.Identification: [
  {
    $Type  : 'UI.DataFieldForAction',
    Action : 'deelSrv.GenerateDonorSummary',
    Label  : 'Generate AI'
  },
  {
    $Type  : 'UI.DataFieldForAction',
    Action : 'deelSrv.RecommendNextBestAction',
    Label  : 'Best Recommended Action'
  }
];

annotate deelSrv.Donor with @UI.FieldGroup #AIInsights: {
  $Type: 'UI.FieldGroupType',
  Data: [
    { $Type: 'UI.DataField', Value: aiSummary, Label: 'AI Summary' }
  ]
};

annotate deelSrv.Donor with @UI.FieldGroup #AIRecommendation: {
  $Type: 'UI.FieldGroupType',
  Data: [
    { $Type: 'UI.DataField', Value: nextBestAction,       Label: 'Next Best Action' },
    { $Type: 'UI.DataField', Value: nextBestActionReason, Label: 'Reason' },
    { $Type: 'UI.DataField', Value: sampleMessage,        Label: 'Sample Message' },
    { $Type: 'UI.DataField', Value: nextBestActionAt,     Label: 'Recommended At' }
  ]
};

// add 2 facets without touching your existing Main facet
annotate deelSrv.Donor with @UI.Facets: [
  { $Type: 'UI.ReferenceFacet', ID: 'Main', Label: 'General Information', Target: '@UI.FieldGroup#Main' },
  { $Type: 'UI.ReferenceFacet', ID: 'AI', Label: 'AI Insights', Target: '@UI.FieldGroup#AIInsights' },
  { $Type: 'UI.ReferenceFacet', ID: 'Reco', Label: 'Engagement Recommendation', Target: '@UI.FieldGroup#AIRecommendation' }
];
