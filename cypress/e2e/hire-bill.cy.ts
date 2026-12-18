/**
 * The one honest failure. It reads the real hiring status and fails until it says 'hired'.
 * CI runs it in its own step that is allowed to fail, so it never blocks a deploy.
 */
interface Status {
  status: string;
}

describe('hire-bill.cy.ts', () => {
  // Deterministic: a retry could only fail the same way.
  it("hire-bill: status should be 'hired'", { retries: 0 }, () => {
    cy.readFile<Status>('src/data/status.json').then(({ status }) => {
      expect(status).to.equal('hired');
    });
  });
});
