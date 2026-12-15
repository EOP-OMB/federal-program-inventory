describe('FPI Taxonomy snapshots', () => {
  const testUrl = '/about/fpi#fpi-taxonomy';

  const waitForTaxonomyTable = () => {
    cy.get('#taxonomy-filter-panels', { timeout: 10000 }).should('be.visible');
    cy.get('#taxonomy-pfa-table', { timeout: 10000 }).should('be.visible');
    cy.get('#taxonomy-pfa-table-body tr', { timeout: 10000 }).should('have.length.greaterThan', 0);
  };

  const expectDesktopSortIndicators = () => {
    cy.get('#taxonomy-pfa-table th[data-column="title"] .taxonomy-sort-indicator')
      .should('be.visible')
      .and('have.class', 'text-ink');
    cy.get('#taxonomy-pfa-table th[data-column="category"] .taxonomy-sort-indicator')
      .should('be.visible')
      .and('have.class', 'text-base-light');
    cy.get('#taxonomy-pfa-table th[data-column="subcategory"] .taxonomy-sort-indicator')
      .should('be.visible')
      .and('have.class', 'text-base-light');
  };

  it('captures a full taxonomy snapshot', () => {
    cy.viewport('macbook-16');
    cy.visit(testUrl);

    waitForTaxonomyTable();
    cy.get('.taxonomy-intro__copy .usa-prose').should('have.length', 2);
    cy.get('#taxonomy-clear-button').should('be.visible');
    expectDesktopSortIndicators();
    cy.get('body').compareSnapshot('taxonomy_page');
  });

  it('captures a full taxonomy mobile snapshot', () => {
    cy.viewport('iphone-8');
    cy.visit(testUrl);

    waitForTaxonomyTable();

    cy.get('#taxonomy-pfa-table-body tr').first().find('td').should('have.length', 3).then(($cells) => {
      const widths = [...$cells].map((cell) => Math.round(cell.getBoundingClientRect().width));
      expect(widths[0]).to.equal(widths[1]);
      expect(widths[1]).to.equal(widths[2]);
    });

    cy.get('body').compareSnapshot('taxonomy_page_mobile');
  });
});