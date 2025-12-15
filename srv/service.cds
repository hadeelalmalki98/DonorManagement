using { Deel as my } from '../db/schema.cds';

@path: '/service/deel'
@requires: 'authenticated-user'
service deelSrv {

  entity Donor as projection on my.Donor {
    *,
    aiSummary,
    nextBestAction,
    nextBestActionReason,
    nextBestActionAt,
    sampleMessage
  } actions {

    @Common.SideEffects: { TargetProperties: [ 'aiSummary' ] }
    action GenerateDonorSummary() returns Donor;

    @Common.SideEffects: {
      TargetProperties: [
        'nextBestAction',
        'nextBestActionReason',
        'nextBestActionAt',
        'sampleMessage'
      ]
    }
    action RecommendNextBestAction() returns Donor;

  };

  entity Donation     as projection on my.Donation;
  entity Campaign     as projection on my.Campaign;
  entity Tier         as projection on my.Tier;
  entity DonorPersona as projection on my.DonorPersona;

}
