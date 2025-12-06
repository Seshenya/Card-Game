import {  Deck,CardRange } from "../src/models/deck";
import { Card } from "../src/models/card";

describe("Deck", () => {
    let DeckClass: typeof Deck;
    let MIN_CARD_VALUE: number;
    let MAX_CARD_VALUE: number;

    const loadDeck = () => {
      jest.resetModules();
      DeckClass = require("../src/models/deck").Deck;
      const config = require("../src/config");
      MIN_CARD_VALUE = config.MIN_CARD_VALUE;
      MAX_CARD_VALUE = config.MAX_CARD_VALUE;
    };

    beforeAll(() => {
      process.env.MIN_CARD_VALUE = "1"; 
      process.env.MAX_CARD_VALUE = "10"; 
      loadDeck();
    });

    afterAll(() => {
        delete process.env.MIN_CARD_VALUE;  
        delete process.env.MAX_CARD_VALUE;
      });

  describe("deck value range validation", () => {
    it("should create deck with default range when no range is provided", () => {  // default deck should contain 40 cards (1-10 for each suit)
      const deck = new DeckClass();
      const cards = deck.getCards();
      const expectedCardCount = (MAX_CARD_VALUE - MIN_CARD_VALUE + 1) * Card.SUITS.length;
      expect(cards.length).toBe(expectedCardCount);
    });

    it("should create deck with valid custom range", () => {
      const range: CardRange = { start: 2, end: 5 };
      const deck = new DeckClass(range);
      const cards = deck.getCards();
      const expectedCardCount = (5 - 2 + 1) * Card.SUITS.length;
      expect(cards.length).toBe(expectedCardCount);
    });

    it("should throw error when start of the range is not an integer", () => {
      const range: CardRange = { start: 2.5, end: 5 };
      expect(() => {
        new DeckClass(range);
      }).toThrow(`Invalid card range: ${range.start}-${range.end}`);
    });

    it("should throw error when end of the rangeis not an integer", () => {
      const range: CardRange = { start: 2, end: 5.7 };
      expect(() => {
        new DeckClass(range);
      }).toThrow(`Invalid card range: ${range.start}-${range.end}`);
    });

    it("should throw error when start of the range is below MIN_CARD_VALUE", () => {
      const range: CardRange = { start: MIN_CARD_VALUE - 1, end: MAX_CARD_VALUE };
      expect(() => {
        new DeckClass(range);
      }).toThrow(`Invalid card range: ${range.start}-${range.end}`);
    });

    it("should throw error when end of the range is above MAX_CARD_VALUE", () => {
      const range: CardRange = { start: MIN_CARD_VALUE, end: MAX_CARD_VALUE + 1 };
      expect(() => {
        new DeckClass(range);
      }).toThrow(`Invalid card range: ${range.start}-${range.end}`);
    });

    it("should throw error when start is greater than end of the range", () => {
      const range: CardRange = { start: MAX_CARD_VALUE, end: MIN_CARD_VALUE };
      expect(() => {
        new DeckClass(range);
      }).toThrow(`Invalid card range: ${range.start}-${range.end}`);
    });
  });

  describe("generateStandardDeck() method validation", () => {
    let DeckClass: typeof Deck;

    const loadDeck = () => {
      jest.resetModules();
      DeckClass = require("../src/models/deck").Deck;
    };

    beforeEach(() => {
      process.env.SYMBOL_ALLOWED = "true";
      loadDeck();
    });

    afterAll(() => {
      delete process.env.SYMBOL_ALLOWED 
    });

    it("should generate cards with symbolId when symbol is allowed", () => {
      const deck = new DeckClass();
      const cards = deck.getCards();
      
      cards.forEach(card => {
        expect(card.getSymbolId()).toBeDefined();
        expect(card.getSymbolId()).toBeGreaterThanOrEqual(0);
        expect(card.getSymbolId()).toBeLessThan(Card.SUITS.length);
      });
    });

    it("should generate cards without symbolId when symbolis not allowed", () => {
      process.env.SYMBOL_ALLOWED = "false";
      loadDeck();

      const deck = new DeckClass();
      const cards = deck.getCards();
      
      cards.forEach(card => {
        expect(card.getSymbolId()).toBeUndefined();
      });
    });
  });
});

