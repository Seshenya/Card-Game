import { Card } from "./card";
import { Deck } from "./deck";
import { Player } from "./player";
import { TieBreakerStrategy } from "./tie-breaker";
import { RoundResult } from "./round-result";
import { detailedLog } from "../config";

export class Game {
  private readonly player1: Player;
  private readonly player2: Player;
  private tiePot: Card[] = [];
  private readonly tieBreaker: TieBreakerStrategy;
  private roundCounter: number = 0;
  private readonly playersByName: Map<string, Player> = new Map<string, Player>();
  private winner: Player | null = null;

  constructor(p1Name: string, p2Name: string, tieBreaker: TieBreakerStrategy) {
    const deck = new Deck();
    deck.shuffleDeck();

    const [player1Cards, player2Cards] = this.deal(deck.getCards());

    this.player1 = new Player(p1Name, player1Cards);
    this.player2 = new Player(p2Name, player2Cards);

    this.playersByName.set(this.player1.getName(), this.player1);
    this.playersByName.set(this.player2.getName(), this.player2);

    if (detailedLog) {
      console.log(`${this.player1.getName()} has ${this.player1.getTotalCardsBeforeDraw()} cards`);
      console.log(`${this.player2.getName()} has ${this.player2.getTotalCardsBeforeDraw()} cards`);
    }

    this.tieBreaker = tieBreaker;
  }

  private deal(cards: Card[]): [Card[], Card[]] {
    if (cards.length % 2 !== 0) {
      throw new Error("Number of cards must be even");
    }
    const player1Cards: Card[] = [];
    const player2Cards: Card[] = [];

    for (let i = 0; i < cards.length; i++) {
      if (i % 2 === 0) {
        player1Cards.push(cards[i]!);
      } else {
        player2Cards.push(cards[i]!);
      }
    }

    return [player1Cards, player2Cards];
  }

  getPlayer1(): Player {
    return this.player1;
  }

  getPlayer2(): Player {
    return this.player2;
  }

  playRound(): RoundResult {
    this.roundCounter++;

    const playedCards = new Map<
      string,
      Card | null
    >();

    const card1: Card | null = this.player1.drawCard();
    const card2: Card | null = this.player2.drawCard();

    playedCards.set(this.player1.getName(), card1);
    playedCards.set(this.player2.getName(), card2);

    // if at least one player cannot draw during a tie chain → trigger tie breaker
    if (this.tiePot.length > 0 && (!card1 || !card2)) {
      const winner = this.tieBreaker.resolve(this.player1, this.player2, this.tiePot);
      const tieBreakerMessages = this.tieBreaker.getMessages();
      winner.addToDiscard([...this.tiePot]);
      this.tiePot = [];
      
      // If a card was played, return it to the player who played it (at end of draw pile)
      if (card1 !== null) {
        this.player1.addToBottomOfDrawPile(card1);
      }
      if (card2 !== null) {
        this.player2.addToBottomOfDrawPile(card2);
      }
      
      return new RoundResult(this.roundCounter, playedCards, winner, false, tieBreakerMessages);
    }

    // if someone cannot draw (but not in a tie chain)
    if (!card1 && card2)
      return new RoundResult(this.roundCounter, playedCards, this.player2, false);
    if (!card2 && card1)
      return new RoundResult(this.roundCounter, playedCards, this.player1, false);

    if (card1!.getValue() === card2!.getValue()) {
      this.tiePot.push(...[card1!, card2!]);
      return new RoundResult(this.roundCounter, playedCards, null, true);
    }

    const winner = card1!.getValue() > card2!.getValue() ? this.player1 : this.player2;
    winner.addToDiscard([...this.tiePot, ...[card1!, card2!]]);
    this.tiePot = [];

    return new RoundResult(this.roundCounter, playedCards, winner, false);
  }

  getRoundCounter(): number {
    return this.roundCounter;
  }

  playGame(): void {
    while ((!this.player1.hasNoCards() && !this.player2.hasNoCards()) || this.tiePot.length > 0) {
      const result: RoundResult = this.playRound();

      if (detailedLog) this.printRound(result);
    }
    
    const winner: Player | null = this.player1.hasNoCards() ? this.player2 : this.player1;
    if (winner) {
      this.winner = winner;
      console.log(`${winner.getName()} wins the game!. Cards left: ${winner.getTotalCards()}`); 
    } 
  }

  getWinner(): Player | null {
    return this.winner;
  }

  printRound(result: RoundResult) {
    console.log(`Round ${result.getRoundNumber()}:`);

    for (const [playerName, card] of result.getPlayedCards().entries()) {
      const player = this.playersByName.get(playerName);
      if (!player) {
        throw new Error(`Player ${playerName} not found`);
      }
      
      if (card !== null) {
        console.log(
          `${playerName} (${player.getTotalCardsBeforeDraw()} cards): ${card.toString()}`
        );
      } else {
        console.log(`${playerName} (${player.getTotalCardsBeforeDraw()} cards): NO CARD`);
      }
    }

    // Print tie breaker messages if any
    const tieBreakerMessages = result.getTieBreakerMessages();
    if (tieBreakerMessages.length > 0 && detailedLog) {
      tieBreakerMessages.forEach(message => console.log(message));
    }

    const winner: Player | null = result.getRoundWinner();
    if (winner) console.log(`${winner.getName()} wins this round\n`);
    else console.log("No winner in this round\n");
  }
}
