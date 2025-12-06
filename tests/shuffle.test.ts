import { shuffle } from "../src/utils/shuffle";
import { Card } from "../src/models/card";

describe("shuffle", () => {
  let CardClass: typeof Card;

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

  describe("shuffle functionality", () => {
    it("should shuffle a deck of cards and the order of the cards should be different", () => {
      const cards = [
        new CardClass(1),
        new CardClass(2),
        new CardClass(3),
        new CardClass(4),
        new CardClass(5),
      ];
      const originalOrder = cards.map(card => card.getValue());
      const originalCards = [...cards];

      const mockRandom = jest.spyOn(Math, "random");
      mockRandom.mockReturnValue(0.5);

      shuffle(cards);
      mockRandom.mockRestore();

      const shuffledOrder = cards.map(card => card.getValue());
      expect(shuffledOrder).not.toEqual(originalOrder);

      const originalValues = originalCards.map(card => card.getValue()).sort();
      const shuffledValues = cards.map(card => card.getValue()).sort();
      expect(shuffledValues).toEqual(originalValues);
    });

    it("should shuffle cards with same random values and the order of the cards should be the same", () => {
      const cardsPile1 = [
        new CardClass(1),
        new CardClass(2),
        new CardClass(3),
        new CardClass(4),
      ];
      
      const cardsPile2 = [...cardsPile1].map(card => new CardClass(card.getValue()));

      const mockRandom = jest.spyOn(Math, "random");
      mockRandom
        .mockReturnValue(0.5)
      shuffle(cardsPile1);
      const shuffledOrder1 = cardsPile1.map(card => card.getValue());

      shuffle(cardsPile2);
      mockRandom.mockRestore();
      const shuffledOrder2 = cardsPile2.map(card => card.getValue());

      expect(shuffledOrder1).toEqual(shuffledOrder2);
    });
  });
});
