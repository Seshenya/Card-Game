import { RoundResult } from "../src/models/round-result";
import { Card } from "../src/models/card";
import { Player } from "../src/models/player";

describe("RoundResult", () => {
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
        (Player as any).usedNames?.clear();
      });

  describe("results of the round validation", () => {

    it("should create RoundResult with a winner when one player wins the round without a tie", () => {
        const card1 = new CardClass(10);
        const card2 = new CardClass(8);
        const player1 = new Player("Player 1", [card1]);
        
        const playedCards = new Map<string, Card | null>([
          ["Player 1", card1],
          ["Player 2", card2],
        ]);
      const roundResult = new RoundResult(1, playedCards, player1, false);

      expect(roundResult.getRoundWinner()).toBe(player1);
      expect(roundResult.getTieBreakerMessages()).toEqual([]);
    });

    it("should create RoundResult with null winner when the round is a tie", () => {
        const tieCard1 = new CardClass(5);
        const tieCard2 = new CardClass(5);
        const playedCards = new Map<string, Card | null>([
          ["Player 1", tieCard1],
          ["Player 2", tieCard2],
        ]);
        const roundResult = new RoundResult(2, playedCards, null, true);
  
        expect(tieCard1.getValue()).toBe(tieCard2.getValue());
        expect(roundResult.getRoundWinner()).toBeNull();
      });

    it("should create RoundResult with tie breaker messages", () => {
        const tieCard1 = new CardClass(5);
        const tieCard2 = new CardClass(5);
        const playedCards = new Map<string, Card | null>([
          ["Player 1", tieCard1],
          ["Player 2", tieCard2],
        ]);
      const tieBreakerMessages = ["Tie occurred", "Using tie breaker"];
      const roundResult = new RoundResult(3, playedCards, null, true, tieBreakerMessages);

      expect(roundResult.getTieBreakerMessages()).toEqual(tieBreakerMessages);
    });
   
  });
});

