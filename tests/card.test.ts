import { Card } from "../src/models/card";
import { MIN_CARD_VALUE, MAX_CARD_VALUE } from "../src/config";

describe("Card", () => {
  describe("card value validation", () => {
    it("should throw error when value is not an interger", () => {
      const invalidValue = 8.5;
      expect(() => {
        new Card(invalidValue);
      }).toThrow(`Invalid card value: ${invalidValue}`);
    });

    it("should throw error when value is below MIN_CARD_VALUE", () => {
      const invalidValue = MIN_CARD_VALUE - 1;
      expect(() => {
        new Card(invalidValue);
      }).toThrow(`Invalid card value: ${invalidValue}`);
    });

    it("should throw error when value is above MAX_CARD_VALUE", () => {
      const invalidValue = MAX_CARD_VALUE + 1;
      expect(() => {
        new Card(invalidValue);
      }).toThrow(`Invalid card value: ${invalidValue}`);
    });

    it("should create card successfully when value is MIN_CARD_VALUE", () => {
      const card = new Card(MIN_CARD_VALUE);
      expect(card.getValue()).toBe(MIN_CARD_VALUE);
    });

    it("should create card successfully when value is MAX_CARD_VALUE", () => {
      const card = new Card(MAX_CARD_VALUE);
      expect(card.getValue()).toBe(MAX_CARD_VALUE);
    });

    it("should create card successfully with value in valid range", () => {
      const value = Math.floor((MAX_CARD_VALUE + MIN_CARD_VALUE) / 2);
      const card = new Card(value);
      expect(card.getValue()).toBe(value);
    });
  });

  describe("card symbolId validation", () => {
    let CardClass: typeof Card;

    const loadCard = () => {
      jest.resetModules();
      CardClass = require("../src/models/card").Card;
    };

    beforeEach(() => {
      process.env.SYMBOL_ALLOWED = "true"; 
      loadCard();
    });

    afterAll(() => {
      delete process.env.SYMBOL_ALLOWED;
    });

    it("should throw error when symbol is allowed but symbolId is negative", () => {
      const validValue = MAX_CARD_VALUE;
      const invalidSymbolId = -1;

      expect(() => {
        new CardClass(validValue, invalidSymbolId);
      }).toThrow(`Invalid symbol ID: ${invalidSymbolId}`);
    });

    it("should throw error when symbol is allowed but symbolId is out of range (greater than last index of the symbols array)", () => {
      const validValue = MAX_CARD_VALUE;
      const invalidSymbolId = CardClass.SUITS.length;

      expect(() => {
        new CardClass(validValue, invalidSymbolId);
      }).toThrow(`Invalid symbol ID: ${invalidSymbolId}`);
    });

    it("should set symbolId to 'undefined' when symbol is allowed but symbolId is not defined", () => {
      const undefinedSymbolId = undefined;
      const validValue = MAX_CARD_VALUE;

      const card = new CardClass(validValue, undefinedSymbolId);
      expect(card.getSymbolId()).toBe(undefinedSymbolId);
    });

    it("should set symbolId to 'undefined' when symbol is allowed but symbolId is not defined", () => {
      const validValue = MAX_CARD_VALUE;
      const undefinedSymbolId = undefined;

      const card = new CardClass(validValue, undefinedSymbolId);
      expect(card.getSymbolId()).toBe(undefinedSymbolId);
    });

    it("should set symbolId to 'undefined' when symbol is not allowed (even though the symbol is defined)", () => {
      process.env.SYMBOL_ALLOWED = "false";
      loadCard();

      const validValue = MAX_CARD_VALUE;
      const validSymbolId = CardClass.SUITS.length - 1;

      const card = new CardClass(validValue, validSymbolId);
      expect(card.getSymbolId()).toBe(undefined);
    });

    it("should set value and symbolId both succeessfully when symbol is allowed and value is in the valid", () => {
      const validValue = MAX_CARD_VALUE;
      const validSymbolId = CardClass.SUITS.length - 1;

      const card = new CardClass(validValue, validSymbolId);
      expect(card.getValue()).toBe(validValue);
      expect(card.getSymbolId()).toBe(validSymbolId);
    });
  });

  describe("toString() method validation", () => {
    let CardClass: typeof Card;

    const loadCard = () => {
      jest.resetModules();
      CardClass = require("../src/models/card").Card;
    };

    beforeEach(() => {
      process.env.DETAILED_LOG = "true"; 
      process.env.SYMBOL_ALLOWED = "true"; 
      loadCard();
    });

    afterAll(() => {
      delete process.env.SYMBOL_ALLOWED;
      delete process.env.DETAILED_LOG;
    });

      it("should return only the value when detailedLog is set to false", () => {
        process.env.DETAILED_LOG = "false";
        loadCard();
        const validValue = MAX_CARD_VALUE;
      const validSymbolId = CardClass.SUITS.length - 1;
      
        const card = new CardClass(validValue, validSymbolId);
        const result = card.toString();
        expect(result).toBe(`${validValue}`);
      });

      it("should return only the value when detailedLog is set to true but symbol is not allowed", () => {
        process.env.SYMBOL_ALLOWED = "false";
        loadCard();

        const validValue = MAX_CARD_VALUE;
      const validSymbolId = CardClass.SUITS.length - 1;
      
        const card = new CardClass(validValue, validSymbolId);
        const result = card.toString();
        expect(result).toBe(`${validValue}`);
      });

      it("should return only the value when detailedLog is set to true and symbol is allowed but symbolId is undefined", () => {
        
        const validValue = MAX_CARD_VALUE;
      const undefinedSymbolId = undefined;
      
        const card = new CardClass(validValue, undefinedSymbolId);
        const result = card.toString();
        expect(result).toBe(`${validValue}`);
      });

      it("should return both the value and the symbol when detailedLog is set to true, symbol is allowed and symbolId is a valid one", () => {
        
        const validValue = MAX_CARD_VALUE;
        const validSymbolId = CardClass.SUITS.length - 1;
        const suit = CardClass.SUITS[validSymbolId];
      
        const card = new CardClass(validValue, validSymbolId);
        const result = card.toString();
        expect(result).toBe(`${validValue} (${suit})`);
      });
    });
});
