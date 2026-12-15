describe('About pages', () => {
  const aboutUrl = 'test/about-fpi.html';

  const expectActiveSection = (label) => {
    cy.contains('#about-nav a', label).should('have.attr', 'aria-current', 'page');
  };

  it('switches about sections from the horizontal navigation', () => {
    cy.viewport('macbook-16');
    cy.visit(aboutUrl);

    cy.get('#about-nav a').should('have.length', 5);
    expectActiveSection('Overview');
    cy.get('#overview').should('be.visible');
    cy.get('#overview [data-story-figure="9"].is-active').should('exist');

    cy.contains('#about-nav a', 'Timeline').click();
    expectActiveSection('Timeline');
    cy.get('#timeline').should('be.visible');
    cy.get('.fpi-timeline').should('be.visible');
    cy.get('.fpi-timeline li').should('have.length', 18);

    cy.contains('#about-nav a', 'Terms and Concepts').click();
    expectActiveSection('Terms and Concepts');
    cy.get('#about-accordion').should('be.visible');
    cy.get('#about-accordion .usa-accordion__button').first()
      .should('have.attr', 'aria-expanded', 'false');
    cy.get('#about-accordion .usa-accordion__content').first().should('have.attr', 'hidden');

    cy.contains('#about-nav a', 'Datasets').click();
    expectActiveSection('Datasets');
    cy.get('#about-download-table-container').should('be.visible');

    cy.contains('#about-nav a', 'Taxonomy').click();
    expectActiveSection('Taxonomy');
    cy.get('#taxonomy-pfa-table', { timeout: 10000 }).should('be.visible');
    cy.get('.taxonomy-intro__copy .usa-prose').should('have.length', 2);
  });

  it('full page screenshot - overview', () => {
    cy.viewport('macbook-16');
    cy.visit(aboutUrl);
    cy.get('#overview').should('be.visible');
    cy.get('body').compareSnapshot('overview');
  });

  it('nav responsiveness', () => {
    cy.viewport('iphone-8');
    cy.visit(aboutUrl);
    cy.get('#about-nav').should('be.visible');
    cy.get('#about-nav a').should('have.length', 5);
    cy.get('body').compareSnapshot('nav_responsiveness');
  });

  it('full page screenshot - timeline', () => {
    cy.viewport('macbook-16');
    cy.visit(`${aboutUrl}#timeline`);
    cy.get('.fpi-timeline').should('be.visible');
    cy.get('body').compareSnapshot('timeline');
  });

  it('full page screenshot - terms and concepts', () => {
    cy.viewport('macbook-16');
    cy.visit(`${aboutUrl}#terms-concepts`);
    cy.get('#about-accordion').should('be.visible');
    cy.get('body').compareSnapshot('terms_and_concepts');
  });

  it('full page screenshot - datasets', () => {
    cy.viewport('macbook-16');
    cy.visit(`${aboutUrl}#terms`);
    cy.get('#about-download-table-container').should('be.visible');
    cy.get('body').compareSnapshot('datasets');
  });

  it('downloads all files from the about download table', () => {
    cy.visit('about/fpi#terms');

    cy.get('#about-download-table-container').should('be.visible');
    cy.get('#about-download-table-container a[download]')
      .should('have.length.greaterThan', 0)
      .each(($anchor, index) => {
        const href = $anchor.prop('href');
        const alias = `downloadFile${index}`;

        cy.intercept('GET', href).as(alias);
        cy.wrap($anchor).click();
        cy.wait(`@${alias}`).then((interception) => {
          const { response } = interception;
          const contentType = response?.headers?.['content-type'] || '';
          const locationHeader = response?.headers?.location;

          expect(response?.statusCode).to.be.oneOf([200, 304]);
          expect(response?.statusCode, `unexpected redirect for ${href}`).to.not.be.oneOf([301, 302, 303, 307, 308]);
          expect(locationHeader, `redirect location header should be absent for ${href}`).to.not.exist;
          expect(contentType, `expected file content for ${href}, got HTML fallback`).to.not.include('text/html');
        });
      });
  });
});
