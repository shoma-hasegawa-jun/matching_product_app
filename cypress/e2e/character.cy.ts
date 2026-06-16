describe('キャラクター機能', () => {
  beforeEach(() => {
    cy.login(); // カスタムコマンドでログイン処理を実装
  });

  it('キャラクター一覧が表示されること', () => {
    cy.visit('/characters');
    cy.get('[data-testid="character-list"]').should('exist');
    cy.get('[data-testid="character-card"]').should('have.length.at.least', 1);
  });

  it('キャラクター詳細が表示されること', () => {
    cy.visit('/characters');
    cy.get('[data-testid="character-card"]').first().click();
    cy.url().should('include', '/characters/');
    cy.get('[data-testid="character-detail"]').should('exist');
  });

  it('アイテムを使用できること', () => {
    cy.visit('/characters/1');
    cy.get('[data-testid="inventory-tab"]').click();
    cy.get('[data-testid="item-card"]').first().click();
    cy.get('[data-testid="use-item-button"]').click();
    cy.get('[data-testid="success-toast"]').should('exist');
  });

  it('効果シミュレーターが動作すること', () => {
    cy.visit('/characters/1/effects');
    cy.get('[data-testid="effect-select-1"]').select('1');
    cy.get('[data-testid="effect-select-2"]').select('2');
    cy.get('[data-testid="simulate-button"]').click();
    cy.get('[data-testid="simulation-result"]').should('exist');
  });

  it('所持金の更新が反映されること', () => {
    cy.visit('/characters/1');
    cy.get('[data-testid="wallet-balance"]').invoke('text').then((initialBalance) => {
      cy.get('[data-testid="earn-coins-button"]').click();
      cy.get('[data-testid="wallet-balance"]').should(($el) => {
        const newBalance = $el.text();
        expect(parseInt(newBalance)).to.be.gt(parseInt(initialBalance));
      });
    });
  });
}); 