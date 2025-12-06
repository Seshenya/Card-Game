import { Game } from "../src/models/game";
import { CoinTossTieBreaker, FirstOutLosesTieBreaker } from "../src/models/tie-breaker";
import { Deck } from "../src/models/deck";
import { Card } from "../src/models/card";
import { Player } from "../src/models/player";
import { Deque } from "@datastructures-js/deque";

jest.mock("../src/models/deck");

describe("Game", () => {
  let CardClass: any;

  beforeAll(() => {
    process.env.MIN_CARD_VALUE = "1";
    process.env.MAX_CARD_VALUE = "10";
    process.env.DETAILED_LOG = "false";
    jest.resetModules();
    CardClass = require("../src/models/card").Card;
  });

  afterAll(() => {
    delete process.env.MIN_CARD_VALUE;
    delete process.env.MAX_CARD_VALUE;
    delete process.env.DETAILED_LOG
  });

  afterEach(() => {
    (Player as any).usedNames?.clear();
    jest.clearAllMocks();
  });

  
  // Test-only class that extends CoinTossTieBreaker to allow controlling the winner
  class MockedCoinTossTieBreaker extends CoinTossTieBreaker {
    private forcedWinner: 1 | 2;

    constructor(winner: 1 | 2) {
      super();
      this.forcedWinner = winner;
    }

    protected doResolve(player1: Player, player2: Player): Player {
      return this.forcedWinner === 1 ? player1 : player2;
    }
  }
  
  // Local helper function to create cards using the reloaded Card class
  function createCards(values: number[]): InstanceType<typeof CardClass>[] {
    return values.map(value => new CardClass(value));
  }

  /**
   * Local helper function to create a game with custom draw piles. 
   * This uses a combined deck, so both players must have equal cards
   */
  function createGameWithCustomPiles(
    player1Cards: InstanceType<typeof CardClass>[],
    player2Cards: InstanceType<typeof CardClass>[],
    tieBreaker: CoinTossTieBreaker | FirstOutLosesTieBreaker,
    p1Name: string = "Player 1",
    p2Name: string = "Player 2",
  ): Game {
    
    const allCards: InstanceType<typeof CardClass>[] = [];
    for (let i = 0; i < player1Cards.length; i++) {
      allCards.push(player1Cards[i]!);
      allCards.push(player2Cards[i]!);
    }

    // Mock Deck constructor and methods
    (Deck as jest.MockedClass<typeof Deck>).mockImplementation(function(this: any) {
      this.cards = allCards;
      this.getCards = jest.fn().mockReturnValue(allCards);
      this.shuffleDeck = jest.fn();
      return this;
    });

    return new Game(p1Name, p2Name, tieBreaker);
  }
  
  /**
   * Local helper function to create a game with directly specified draw piles for each player
   * This bypasses the deal() method and directly sets each player's draw pile
   */
  function createGameWithDirectPiles(
    player1Cards: InstanceType<typeof CardClass>[],
    player2Cards: InstanceType<typeof CardClass>[],
    tieBreaker: CoinTossTieBreaker | FirstOutLosesTieBreaker,
    p1Name: string = "Player 1",
    p2Name: string = "Player 2"
  ): Game {
    // Create a minimal deck for Game constructor
    const minCards = [new CardClass(1), new CardClass(1)];
    
    // Mock Deck constructor and methods
    (Deck as jest.MockedClass<typeof Deck>).mockImplementation(function(this: any) {
      this.cards = minCards;
      this.getCards = jest.fn().mockReturnValue(minCards);
      this.shuffleDeck = jest.fn();
      return this;
    });

    // Create the game (it will deal the minimal cards, but they will be replaced with the direct piles)
    const game = new Game(p1Name, p2Name, tieBreaker);

    const player1 = game.getPlayer1();
    const player2 = game.getPlayer2();
    
    (player1 as any).drawPile = new Deque<Card>([...player1Cards]);
    (player1 as any).discardPile = [];
    (player1 as any).totalCardsBeforeDraw = player1Cards.length;
    
    (player2 as any).drawPile = new Deque<Card>([...player2Cards]);
    (player2 as any).discardPile = [];
    (player2 as any).totalCardsBeforeDraw = player2Cards.length;

    return game;
  }

  describe("playRound with custom draw piles", () => {
    it("should have player 1 win when they have a higher card", () => {
      const player1Cards = createCards([5, 3, 2]);
      const player2Cards = createCards([4, 1, 1]);
      const tieBreaker = new CoinTossTieBreaker();
      
      const game = createGameWithCustomPiles(player1Cards, player2Cards, tieBreaker);
      const result = game.playRound();
      
      expect(result.getRoundWinner()).not.toBeNull();
      expect(result.getRoundWinner()?.getName()).toBe("Player 1");
      expect(game.getPlayer1().getTotalCards()).toBe(4);
      expect(game.getPlayer2().getTotalCards()).toBe(2);
    });

    it("should have player 2 win when they have a higher card", () => {
      const player1Cards = createCards([3, 2, 1]);
      const player2Cards = createCards([5, 4, 1]);
      const tieBreaker = new CoinTossTieBreaker();
      
      const game = createGameWithCustomPiles(player1Cards, player2Cards, tieBreaker);
      const result = game.playRound();
      
      expect(result.getRoundWinner()?.getName()).toBe("Player 2");
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(4);
    });

    it("should result in a tie when cards have the same value", () => {
      const player1Cards = createCards([5, 3, 2]);
      const player2Cards = createCards([5, 4, 1]);
      const tieBreaker = new CoinTossTieBreaker();
      
      const game = createGameWithCustomPiles(player1Cards, player2Cards, tieBreaker);
      const result = game.playRound();
      
      expect(result.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(2);
    });

    it("should handle multiple ties in sequence", () => {
      const player1Cards = createCards([5, 5, 3, 2]);
      const player2Cards = createCards([5, 5, 4, 1]);
      const tieBreaker = new CoinTossTieBreaker();
      
      const game = createGameWithCustomPiles(player1Cards, player2Cards, tieBreaker);
      
      // First round: tie
      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();
      
      // Second round: tie again
      const result2 = game.playRound();
      expect(result2.getRoundWinner()).toBeNull();
      
      // Third round: player 2 wins
      const result3 = game.playRound();
      expect(result3.getRoundWinner()?.getName()).toBe("Player 2");

      expect(game.getPlayer1().getTotalCards()).toBe(1);
      expect(game.getPlayer2().getTotalCards()).toBe(7);
    });
  });

  describe("tie breaker scenarios", () => {
    it("should trigger tie breaker when player runs out during tie chain when tie breaker is FirstOutLosesTieBreaker. Player 1 loses this round", () => {
      const player1Cards = createCards([5, 3]); 
      const player2Cards = createCards([5, 3, 4, 4]); 
      const tieBreaker = new FirstOutLosesTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);
      
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(4);

      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(1);
      expect(game.getPlayer2().getTotalCards()).toBe(3);

      const result2 = game.playRound();
      expect(result2.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(2);

      const result3 = game.playRound();
      expect(result3.getRoundWinner()?.getName()).toBe("Player 2");
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(6);
    });
    
    it("should trigger tie breaker when player runs out during tie chain when tie breaker is FirstOutLosesTieBreaker. Player 2 loses this round", () => { 
      const player1Cards = createCards([5, 3, 4, 4]);
      const player2Cards = createCards([5, 3]); 
      const tieBreaker = new FirstOutLosesTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);
      
      expect(game.getPlayer1().getTotalCards()).toBe(4);
      expect(game.getPlayer2().getTotalCards()).toBe(2);

      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(3);
      expect(game.getPlayer2().getTotalCards()).toBe(1);

      const result2 = game.playRound();
      expect(result2.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(0);

      const result3 = game.playRound();
      expect(result3.getRoundWinner()?.getName()).toBe("Player 1");
      expect(game.getPlayer1().getTotalCards()).toBe(6);
      expect(game.getPlayer2().getTotalCards()).toBe(0);
    });

    it("should trigger tie breaker when both players run out during tie chain when tie breaker is FirstOutLosesTieBreaker", () => {
      const player1Cards = createCards([5, 3, 4]); 
      const player2Cards = createCards([5, 3, 4]); 
      const tieBreaker = new FirstOutLosesTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);
      
      expect(game.getPlayer1().getTotalCards()).toBe(3);
      expect(game.getPlayer2().getTotalCards()).toBe(3);

      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(2);

      const result2 = game.playRound();
      expect(result2.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(1);
      expect(game.getPlayer2().getTotalCards()).toBe(1);

      const result3 = game.playRound();
      expect(result3.getRoundWinner()).toBeNull();
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(0);

      // First player runs out of cards first, therefore player 2 wins
      const result4 = game.playRound();
      expect(result4.getRoundWinner()?.getName()).toBe("Player 2");
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(6);
    });

    it('some player should win the game when the tie is CoinTossTieBreaker and both players run out of cards', () => {
      const player1Cards = createCards([5, 3]); 
      const player2Cards = createCards([5, 3]);
      const tieBreaker = new CoinTossTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);
      
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(2);

      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();

      const result2 = game.playRound();
      expect(result2.getRoundWinner()).toBeNull();

      const result3 = game.playRound();
      expect(result3.getRoundWinner()?.getName()).not.toBeNull(); // Either player 1 or player 2 should win
    });

    it('some player should win the game when the tie is CoinTossTieBreaker and one player runs out of cards', () => {
      const player1Cards = createCards([5, 3, 4]); 
      const player2Cards = createCards([5]);
      const tieBreaker = new MockedCoinTossTieBreaker(2);
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);
      
      const result1 = game.playRound();
      expect(result1.getRoundWinner()).toBeNull();

      const result2 = game.playRound();
      expect(result2.getRoundWinner()?.getName()).toBe("Player 2");
      expect(game.getPlayer1().getTotalCards()).toBe(2);
      expect(game.getPlayer2().getTotalCards()).toBe(2);
    });
  });

  describe("game scenarios", () => {
    it('player 1 should win the game: last card of one player ends in a tie and that player loses the tie breaker', () => {
      const player1Cards = createCards([5, 3, 4]); 
      const player2Cards = createCards([5]);
      const tieBreaker = new MockedCoinTossTieBreaker(1);
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);

      game.playGame();
      expect(game.getPlayer1().getTotalCards()).toBe(4);
      expect(game.getPlayer2().getTotalCards()).toBe(0);
      expect(game.getWinner()?.getName()).toBe("Player 1");
    });

    it('player 2 should win the game: last card of one player ends in a tie and that player wins the tie breaker, ends up winning the game', () => {
      const player1Cards = createCards([5, 3, 4]); 
      const player2Cards = createCards([5]);
      const tieBreaker = new MockedCoinTossTieBreaker(2);
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);

      game.playGame();
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(4);
      expect(game.getWinner()?.getName()).toBe("Player 2");

      // Treating tie break as a round
      // 1 -> tie. 5 vs 5
      // 2 -> tie break and player 2 wins
      // 3 -> player 2 wins. 3 vs 5
      // 4 -> player 2 wins. 4 vs 5
      expect(game.getRoundCounter()).toBe(4);
    });

    it('player 1 should win the game: one player runs out of cards first and tie breaker is FirstOutLosesTieBreaker', () => {
      const player1Cards = createCards([5, 3, 4]); 
      const player2Cards = createCards([5]);
      const tieBreaker = new FirstOutLosesTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);

      game.playGame();
      expect(game.getPlayer1().getTotalCards()).toBe(4);
      expect(game.getPlayer2().getTotalCards()).toBe(0);
      expect(game.getWinner()?.getName()).toBe("Player 1");
      expect(game.getRoundCounter()).toBe(2);
    });

    it('player 2 should win the game: both players run out of cards and tie breaker is FirstOutLosesTieBreaker', () => {
      const player1Cards = createCards([1, 2, 3, 4]); 
      const player2Cards = createCards([1, 2, 3, 4]);
      const tieBreaker = new FirstOutLosesTieBreaker();
      
      const game = createGameWithDirectPiles(player1Cards, player2Cards, tieBreaker);

      game.playGame();
      expect(game.getPlayer1().getTotalCards()).toBe(0);
      expect(game.getPlayer2().getTotalCards()).toBe(8);
      expect(game.getWinner()?.getName()).toBe("Player 2");
      expect(game.getRoundCounter()).toBe(5);
    });
  });
});
