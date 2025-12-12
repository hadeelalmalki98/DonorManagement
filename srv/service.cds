using { Deel as my } from '../db/schema.cds';

@path: '/service/deel'
@requires: 'authenticated-user'
service deelSrv {
  @odata.draft.enabled
  entity Donor as projection on my.Donor;
  @odata.draft.enabled
  entity Donation as projection on my.Donation;
  @odata.draft.enabled
  entity Campaign as projection on my.Campaign;
  @odata.draft.enabled
  entity Tier as projection on my.Tier;
  @odata.draft.enabled
  entity DonorPersona as projection on my.DonorPersona;
}