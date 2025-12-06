import { Player } from "../src/models/player";
import { Card } from "../src/models/card";

describe("Player", () => {
  let CardClass: typeof Card;

  afterEach(() => {
    (Player as any).usedNames?.clear();
  });

  beforeAll(() => {
    process.env.MIN_CARD_VALUE = "1";
    process.env.MAX_CARD_VALUE = "10";
    jest.resetModules();
    CardClass = require("../src/models/card").Card;
  });

  afterAll(() => {
    delete process.env.MIN_CARD_VALUE;
    delete process.env.MAX_CARD_VALUE;
  });

  describe("player name validation", () => {
    it("should throw error when name is empty string", () => {
      const cards = [new CardClass(5)];
      expect(() => {
        new Player("", cards);
      }).toThrow("Player name cannot be empty");
    });

    it("should throw error when name is only whitespace", () => {
      const cards = [new CardClass(5)];
      expect(() => {
        new Player("   ", cards);
      }).toThrow("Player name cannot be empty");
    });

    it("should throw error when name is null", () => {
      const cards = [new CardClass(5)];
      expect(() => {
        new Player(null as any, cards);
      }).toThrow("Player name cannot be empty");
    });

    it("should create player successfully with valid name", () => {
      const cards = [new CardClass(5)];
      const player = new Player("Player 1", cards);
      expect(player.getName()).toBe("Player 1");
    });
  });

  describe("duplicate name prevention", () => {
    it("should throw error when two players have the same name", () => {
      const cards1 = [new CardClass(5)];
      const cards2 = [new CardClass(8)];
      const player1 = new Player("Player 1", cards1);

      expect(() => {
        new Player("Player 1", cards2);
      }).toThrow(`Player name "${player1.getName()}" is already taken`);
    });

    it("should throw error when two players have the same name after trimming", () => {
      const cards1 = [new CardClass(5)];
      const cards2 = [new CardClass(8)];
      const player1 = new Player("Player 1", cards1);

      expect(() => {
        new Player("  Player 1  ", cards2);
      }).toThrow(`Player name "${player1.getName()}" is already taken`);
    });

    it("should allow players with different names", () => {
      const cards1 = [new CardClass(5)];
      const cards2 = [new CardClass(8)];
      const player1 = new Player("Player 1", cards1);
      const player2 = new Player("Player 2", cards2);

      expect(player1.getName()).toBe("Player 1");
      expect(player2.getName()).toBe("Player 2");
    });

    it("should throw error when two players have the same name after trimming and case-insensitive", () => {
      const cards1 = [new CardClass(5)];
      const cards2 = [new CardClass(8)];
      const player1 = new Player("player 1", cards1);
      expect(() => {
        new Player("  Player 1  ", cards2);
      }).toThrow('Player name "Player 1" is already taken');
    });
  });

  describe("getName()", () => {
    it("should return trimmed name", () => {
      const cards = [new CardClass(5)];
      const player = new Player("  Test Player  ", cards);
      expect(player.getName()).toBe("Test Player");
    });
  });

  describe("getTotalCards()", () => {
    it("should return total number of cards in draw and discard piles", () => {
      const cards = [new CardClass(5), new CardClass(8), new CardClass(3)];
      const player = new Player("Player 1", cards);
      expect(player.getTotalCards()).toBe(3);
    });

    it("should return 0 when player has no cards", () => {
      const cards: Card[] = [];
      const player = new Player("Player 1", cards);
      expect(player.getTotalCards()).toBe(0);
    });

    it("should include cards in both draw and discard piles", () => {
      const cards = [new CardClass(5), new CardClass(8)];
      const player = new Player("Player 1", cards);
      player.addToDiscard([new CardClass(3)]);
      expect(player.getTotalCards()).toBe(3);
    });
  });

  describe("drawCard()", () => {
    it("should draw a card from the top of the draw pile and remove it from the draw pile", () => {
      const card1 = new CardClass(5);
      const card2 = new CardClass(8);
      const cards = [card1, card2];
      const player = new Player("Player 1", cards);

      const drawnCard = player.drawCard();
      expect(drawnCard).toBe(card1);
      expect(player.getTotalCards()).toBe(1);
    });

    it("should return null when player has no cards", () => {
      const cards: Card[] = [];
      const player = new Player("Player 1", cards);
      const drawnCard = player.drawCard();
      expect(drawnCard).toBeNull();
      expect(player.getTotalCards()).toBe(0);
    });

    it("should draw cards in order", () => {
      const card1 = new CardClass(5);
      const card2 = new CardClass(8);
      const card3 = new CardClass(3);
      const cards = [card1, card2, card3];
      const player = new Player("Player 1", cards);

      expect(player.drawCard()).toBe(card1);
      expect(player.drawCard()).toBe(card2);
      expect(player.drawCard()).toBe(card3);
    });

    it("should shuffle discard pile into draw pile when draw pile is empty", () => {
      const cardToDiscard = new CardClass(8);
      const cards = []; 
      const player = new Player("Player 1", cards);
      player.addToDiscard([cardToDiscard]);

      expect(player.getDrawPile().length).toBe(0);
      expect(player.getTotalCards()).toBe(1);

      const drawnCard = player.drawCard();
      expect(drawnCard).not.toBeNull();
      expect(drawnCard).toEqual(cardToDiscard);
    });
  });

  describe("addToDiscard()", () => {
    it("should add multiple cards to discard pile", () => {
      const cards = [new CardClass(5)];
      const player = new Player("Player 1", cards);
      player.addToDiscard([new CardClass(8)]);
      player.addToDiscard([new CardClass(3), new CardClass(2)]);

      expect(player.getTotalCards()).toBe(4);
    });
  });

  describe("hasNoCards()", () => {
    it("should return true when player has no cards", () => {
      const cards: Card[] = [];
      const player = new Player("Player 1", cards);
      expect(player.hasNoCards()).toBe(true);
    });

    it("should return false when player has cards in draw pile", () => {
      const cards = [new CardClass(5)];
      const player = new Player("Player 1", cards);
      expect(player.hasNoCards()).toBe(false);
    });

    it("should return false when player has cards in discard pile", () => {
      const cards: Card[] = [];
      const player = new Player("Player 1", cards);
      player.addToDiscard([new CardClass(5)]);
      expect(player.hasNoCards()).toBe(false);
    });

    it("should return true after drawing all cards", () => {
      const card1 = new CardClass(5);
      const cards = [card1];
      const player = new Player("Player 1", cards);
      player.drawCard();
      expect(player.hasNoCards()).toBe(true);
    });
  });

  describe("addToBottomOfDrawPile()", () => {
    it("should add a card to the bottom of the draw pile", () => {
      const card1 = new CardClass(5);
      const cards = [new CardClass(8)];
      const player = new Player("Player 1", cards);
      player.addToBottomOfDrawPile(card1);
      expect(player.getDrawPile()).toEqual([new CardClass(8), card1]);
      expect(player.getTotalCards()).toBe(2);
    });

    it("should add a card to the bottom of the draw pile when the draw pile is empty", () => {
      const card1 = new CardClass(5);
      const cards: Card[] = [];
      const player = new Player("Player 1", cards);
      player.addToBottomOfDrawPile(card1);
      expect(player.getDrawPile()).toEqual([card1]);
      expect(player.getTotalCards()).toBe(1);
    });
  });

  describe("getTotalCardsBeforeDraw()", () => {
    it("should return the total number of cards before the last draw", () => {
      const cards = [new CardClass(5), new CardClass(8), new CardClass(3)];
      const player = new Player("Player 1", cards);
      player.drawCard();
      expect(player.getTotalCards()).toBe(2);
      expect(player.getTotalCardsBeforeDraw()).toBe(3);
    });
  });
});

