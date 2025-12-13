using { Deel as my } from '../db/schema.cds';

@path: '/service/deel'
@requires: 'authenticated-user'
service deelSrv {

  // ✅ No Drafts (خليهم بدون @odata.draft.enabled)
  entity Donor        as projection on my.Donor;
  entity Donation     as projection on my.Donation;
  entity Campaign     as projection on my.Campaign;
  entity Tier         as projection on my.Tier;
  entity DonorPersona as projection on my.DonorPersona;

}
