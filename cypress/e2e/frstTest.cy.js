describe('firstTestSuites', () => {
  it('Types of Locators', () => {

    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Form Layouts').click()

    //find by Tag name
    cy.get('input')

    //find by id
    cy.get('#inputEmail1')

    //find by class value
    cy.get('.input-full-width')

    //find by attribute name
    cy.get('[fullwidth]')

    //find by attribute name and value
    cy.get('[placeholder="Email"]')

    //find by entire class value
    cy.get('[class="input-full-width size-medium shape-rectangle"]')

    //find by two attribute
    cy.get('[placeholder="Email"][fullwidth]')

    //find by tag, attribute id and class
    cy.get('input[placeholder="Email"]#inputEmail1.input-full-width')

    //find by cypress test ID
    cy.get('[data-cy="imputEmail1"]')
  });

  it('Finding Web Elements', () => {
    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Form Layouts').click()

    //Theory
    // get() --> find elements on the page by locator globally
    // find() --> find child elements by locator
    // contains() --> find HTML text and by text and locator

    cy.contains('Sign in')
    cy.contains('[status="warning"]', 'Sign in')

    cy.contains('nb-card', 'Horizontal form').find('button') //by tag name
    cy.contains('nb-card', 'Horizontal form').contains('Sign in') //by html text

    //get always will find element on the entire page
    cy.contains('nb-card', 'Horizontal form').get('button')

    //cypress chain and DOM
    cy.get('#inputEmail3')
      .parents('form')
      .find('button')
      .should('contain', 'Sign in')
      .parents('form')
      .find('nb-checkbox')
      .click() // not recommended for chaining click() and type() like this
  });

  it('save subject of the command', () => {
    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Form Layouts').click()

    cy.contains('nb-card', 'Using the Grid')
      .find('[for="inputEmail1"]').should('contain', 'Email')
    cy.contains('nb-card', 'Using the Grid')
      .find('[for="inputPassword2"]').should('contain', 'Password')

    /*make reusable code above*/
    /*//CANNOT DO LIKE THIS >> Wrong approach
    const usingTheGrid = cy.contains('nb-card','Using the Grid')
    usingTheGrid.find('[for="inputEmail1"]').should('contain','Email')
    usingTheGrid.find('[for="inputPassword2"]').should('contain','Password')*/

    //Approach 1 Cypress Alias
    cy.contains('nb-card', 'Using the Grid').as('usingTheGrid')
    cy.get('@usingTheGrid').find('[for="inputEmail1"]').should('contain', 'Email')
    cy.get('@usingTheGrid').find('[for="inputPassword2"]').should('contain', 'Password')

    //Approach 2 Cypress then() methods --> use jQuery use cy.wrap to wrapping to cypress format
    cy.contains('nb-card', 'Using the Grid').then(usingTheGridsForm => {
      cy.wrap(usingTheGridsForm).find('[for="inputEmail1"]').should('contain', 'Email')
      cy.wrap(usingTheGridsForm).find('[for="inputPassword2"]').should('contain', 'Password')
    });
  });

  it('extract text value', () => {
    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Form Layouts').click()

    //1
    cy.get('[for="exampleInputEmail1"]').should('contain', 'Email address')

    //2
    cy.get('[for="exampleInputEmail1"]').then(label => {
      const labelText = label.text()
      expect(labelText).to.equals('Email address')
      //use regular assertion
      cy.wrap(labelText).should('contain', 'Email address')
    });

    //3
    cy.get('[for="exampleInputEmail1"]').invoke('text').then(text => {
      expect(text).to.equal('Email address')
    });

    //set alias text
    cy.get('[for="exampleInputEmail1"]').invoke('text').as('labelText').should('contain', 'Email address')

    //4 invoke label value like a checkbox checked or unchecked
    cy.get('[for="exampleInputEmail1"]').invoke('attr', 'class').then(classValue => {
      expect(classValue).to.equal('label')
    });

    //5 invoke property
    cy.get('#exampleInputEmail1').type('test@test.com')

    //wrong approach to extract property
    //cy.get('#exampleInputEmail1').should('contain', 'test@test.com')
    cy.get('#exampleInputEmail1').invoke('prop', 'value').should('contain', 'test@test.com')
    cy.get('#exampleInputEmail1').invoke('prop', 'value').then(property => {
      expect(property).to.equal('test@test.com')
    });
  });

  it('Radio Buttons', () => {
    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Form Layouts').click()

    cy.contains('nb-card', 'Radio Button').find('[type="radio"]').then(radioButtons => {
      cy.wrap(radioButtons).eq(0).check({force: true}).should('be.checked') // force: true to override disabled
      cy.wrap(radioButtons).eq(1).check({force: true})
      cy.wrap(radioButtons).eq(0).should('not.be.checked')
      cy.wrap(radioButtons).eq(2).should('be.disabled')
    });
  });

  it('checkboxes', () => {
    cy.visit('/')
    cy.contains('Modal & Overlays').click()
    cy.contains('Toastr').click()

    cy.get('[type="checkbox"]').uncheck({force: true})
    cy.get('[type="checkbox"]').eq(0).click({force: true})
  });

  it('Date Picker', () => {
    //cypress doesn't support while loop so use function to repeat click button
    function selectDayFromCurrent(day) {
      const date = new Date()
      date.setDate(date.getDate() + day)
      const futureDate = date.getDate()
      let futureMonth = date.toLocaleString('default', {month: 'short'})
      const futureYear = date.getFullYear()
      let dateToAssert = `${futureMonth} ${futureDate}, ${futureYear}`
      cy.get('nb-calendar-navigation').invoke('attr', 'ng-reflect-date').then(dateAttr => {
        if (!dateAttr.includes(futureMonth) || !dateAttr.includes(futureYear)) {
          cy.get('[data-name="chevron-right"]').click()
          selectDayFromCurrent(day)
        } else {
          cy.get('.day-cell').not('.bounding-month').contains(futureDate).click()
        }
      })

      return dateToAssert
    }

    cy.visit('/')
    cy.contains('Forms').click()
    cy.contains('Datepicker').click()

    cy.contains('nb-card', 'Common Datepicker').find('input').then(input => {
      cy.wrap(input).click()
      const dateToAssert = selectDayFromCurrent(600)
      cy.wrap(input).invoke('prop', 'value').should('contain', dateToAssert)
      cy.wrap(input).should('have.value', dateToAssert)
    })
  })

  it('List and dropdown', () => {
    cy.visit('/')

    // Approach 1
    // cy.get('nav').find('nb-select').click()
    // get selector above can be replaced with
    cy.get('nav nb-select').click()
    cy.get('.options-list').contains('Dark').click()
    cy.get('nav nb-select').should('contain', 'Dark')

    // Approach 2
    cy.get('nav nb-select').then(dropDown => {
      cy.wrap(dropDown).click()
      cy.get('.options-list nb-option').each((listItem, index) => {
        const itemText = listItem.text().trim()
        cy.wrap(listItem).click()
        cy.wrap(dropDown).should('contain', itemText)
        if (index < 3) {
          cy.wrap(dropDown).click()
        }
      })
    })
  })

  it.only('Web tables', () => {
    cy.visit('/')
    cy.contains('Tables & Data').click()
    cy.contains('Smart Table').click()

    //1 Get the row by text
    cy.get('tbody').contains('tr', 'Larry').then(tableRow => {
      cy.wrap(tableRow).find('.nb-edit').click()
      cy.wrap(tableRow).find('[placeholder="Age"]').clear().type('35')
      cy.wrap(tableRow).find('.nb-checkmark').click()
      cy.wrap(tableRow).find('td').eq(6).should('contain','35')
    })

    //2 Get row by indexs
    cy.get('thead').find('.nb-plus').click()
    cy.get('thead').find('tr').eq(2).then(tableRow => {
      cy.wrap(tableRow).find('[placeholder="First Name"]').type('Jonas')
      cy.wrap(tableRow).find('[placeholder="Last Name"]').type('Chena')
      cy.wrap(tableRow).find('[placeholder="Username"]').type('jonanas')
      cy.wrap(tableRow).find('[placeholder="Age"]').type('35')
      cy.wrap(tableRow).find('.nb-checkmark').click()
    })

    cy.get('tbody tr').first().find('td').then(tableColumns => {
      cy.wrap(tableColumns).eq(2).should('contain','Jonas')
      cy.wrap(tableColumns).eq(3).should('contain','Chena')
    })
  })
});
