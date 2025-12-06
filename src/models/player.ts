import { Card } from "./card";
import { shuffle } from "../utils/shuffle";
import { detailedLog } from "../config";
import { Deque } from "@datastructures-js/deque";

export class Player {
  private static usedNames = new Set<string>(); // to prevent duplicate names
  private drawPile: Deque<Card>;
  private discardPile: Card[] = [];
  public readonly name: string; // to prevent modification after construction
  private totalCardsBeforeDraw: number = 0;

  constructor(name: string, cards: Card[]) {
    if (!name || name.trim().length === 0) {
      throw new Error("Player name cannot be empty");
    }

    const trimmedName = name.trim();

    if (Player.usedNames.has(trimmedName.toLowerCase())) {
      throw new Error(`Player name "${trimmedName}" is already taken`);
    }

    Player.usedNames.add(trimmedName.toLowerCase());
    this.name = trimmedName;
    this.drawPile = new Deque<Card>(cards);
    this.totalCardsBeforeDraw = this.drawPile.size();
  }

  getName(): string {
    return this.name;
  }

  getTotalCards(): number {
    return this.drawPile.size() + this.discardPile.length;
  }
  
  getTotalCardsBeforeDraw(): number {
    return this.totalCardsBeforeDraw;
  }

  private reshuffleDiscardIntoDraw(): void {
    if (this.discardPile.length === 0) {
      return;
    }
    if (detailedLog) {
      console.log(`${this.name} reshuffling discard pile into draw pile`);
    }
    shuffle(this.discardPile);
    this.drawPile = new Deque<Card>(this.discardPile);
    this.discardPile = [];
  }

  drawCard(): Card | null {
    this.totalCardsBeforeDraw = this.getTotalCards();
    if (this.drawPile.size() === 0) {
      this.reshuffleDiscardIntoDraw();
    }
    const card = this.drawPile.popFront();
    if (card) {
      card.reveal(); // Flip card face up when drawn
    }
    return card || null;
  }

  addToDiscard(cards: Card[]): void {
    cards.forEach(card => card.conceal()); // Flip cards face down when adding to discard pile
    this.discardPile.push(...cards);
  }

  addToBottomOfDrawPile(card: Card): void {
    card.conceal(); // Flip card face down when putting back in draw pile
    this.drawPile.pushBack(card);
  }

  hasNoCards(): boolean {
    return this.drawPile.size() === 0 && this.discardPile.length === 0;
  }

  getDrawPile(): Card[] {
    return this.drawPile.toArray();
  }
}
