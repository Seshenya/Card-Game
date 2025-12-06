import { Card } from "../models/card";

export function shuffle(cardsArr: Card[]): void {
  // Fisher–Yates Shuffle algorithm
  for (let i = cardsArr.length - 1; i > 0; i--) {
    const j: number = Math.floor(Math.random() * (i + 1));
    const tempCard: Card = cardsArr[i]!;
    cardsArr[i] = cardsArr[j]!;
    cardsArr[j] = tempCard;
  }
}
