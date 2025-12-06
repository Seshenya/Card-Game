import { Card } from "./card";
import { Player } from "./player";

export class RoundResult {
  private roundNumber: number;
  private playedCards: Map<string, Card | null>;
  private winner: Player | null;
  private isTie: boolean;
  private tieBreakerMessages: string[] = [];

  constructor(
    roundNumber: number,
    playedCards: Map<string, Card | null>,
    winner: Player | null,
    isTie: boolean,
    tieBreakerMessages?: string[]
  ) {
    this.roundNumber = roundNumber;
    this.playedCards = playedCards;
    this.winner = winner;
    this.isTie = isTie;
    this.tieBreakerMessages = tieBreakerMessages || [];
  }

  getRoundWinner(): Player | null {
    return this.winner;
  }

  getRoundNumber(): number {
    return this.roundNumber;
  }

  getPlayedCards(): Map<string, Card | null> {
    return this.playedCards;
  }

  getTieBreakerMessages(): string[] {
    return [...this.tieBreakerMessages];
  }
}
