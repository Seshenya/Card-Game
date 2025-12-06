import { Card } from "./card";
import { Player } from "./player";
import { detailedLog } from "../config";

export abstract class TieBreakerStrategy {
  private messages: string[] = [];

  resolve(player1: Player, player2: Player, tiePot: Card[]): Player {
    this.messages = [];

    if (detailedLog) {
      this.messages.push(`Tie breaker triggered: ${this.constructor.name}`);
    }

    this.validateTiePot(tiePot);
    const winner: Player = this.doResolve(player1, player2);
    if (detailedLog) {
      this.messages.push(`Tie breaker winner: ${winner.getName()}`);
    }
    return winner;
  }

 
  getMessages(): string[] {
    return [...this.messages];
  }

  protected addMessage(message: string): void {
    this.messages.push(message);
  }

  protected validateTiePot(tiePot: Card[]): void {
    if (!tiePot || tiePot.length === 0) {
      throw new Error("Tie pot is empty");
    }
  }

  protected abstract doResolve(player1: Player, player2: Player): Player;
}

// Coin Toss Tie Breaker
export class CoinTossTieBreaker extends TieBreakerStrategy {
  protected doResolve(player1: Player, player2: Player): Player {
    const winner = Math.random() < 0.5 ? player1 : player2;
    return winner;
  }
}

// First-To-Run-Out-Loses Tie Breaker
export class FirstOutLosesTieBreaker extends TieBreakerStrategy {
  protected doResolve(player1: Player, player2: Player): Player {
    if (player1.hasNoCards()) {
      return player2;
    }

    if (player2.hasNoCards()) {
      return player1;
    }

    throw new Error("Unexpected behavior: both players have cards");
  }
}
