/**
 * BONUS TASK – 2 test cases: POST (add candidate), DELETE (delete candidate).
 */

import { expect } from 'chai';
import { RestClient, CandidateBody } from '../api/client';
import { log } from '../utils/logger';
import candidatesData from '../data/candidates.json';

const addPayload = candidatesData.add as CandidateBody;

describe('OrangeHRM API – Recruitment', function () {
  this.timeout(60000);

  let client: RestClient;
  let createdId: number;

  before('Login', async function () {
    client = new RestClient();
    await client.login();
  });

  it('POST – Add candidate', async function () {
    const { id } = await client.addCandidate(addPayload);
    expect(id).to.be.a('number').and.greaterThan(0);
    createdId = id;
    log('PASS', 'POST add candidate', { id });
  });

  it('DELETE – Delete candidate', async function () {
    await client.deleteCandidate(createdId);
    log('PASS', 'DELETE candidate', { id: createdId });
  });
});
