# Card Game

A card game implementation where two players compete by playing cards from their decks until one player loses all cards.

## 🎯 Purpose

This project was created to showcase:

- OOP principles like seperation of classes, encapsulation, inheritance, static properties etc.
- SOLID principles
- Best TypeScript practices
- Unit testing principles
- Using suitable data structures appropriately

---

## 🃏 Game Rules

1. **Deck and Cards**

   - Each card shows a number from **1 to 10**, with **4 copies each**, totaling 40 cards.
   - The deck is shuffled at the start of the game.
   - Each player receives **20 cards** as their draw pile.

2. **Turns**

   - Each turn, players draw the top card from their draw pile.
   - If the draw pile is empty, the discard pile is shuffled into the draw pile.
   - The player with the higher card wins both cards and adds them to their discard pile.
   - In case of a tie, the game goes to the next round. Whoever wins that round gets all the tied cards from previous rounds.

3. **Winning**
   - A player loses when they have no cards in either their draw or discard pile.

---

## ⚙️ Features

### 1. Tie Breaking Strategies

When the last round(s) end up in a tie and one or both players end up with no cards to play, a tie-breaking strategy is introduced to find a winner for that round and either continue with the game or determine a final winner. This tie-breaking strategy is also considered as another round of the game. At the beginning of a game, the desired strategy can be configured. CoinToss Strategy is chosen as default.

- **CoinToss Strategy**: Whoever wins the toss gets all the cards in the tie pot and the game continues if both players have cards to play, otherwise the game ends with a winner.

- **First-To-Run-Out-Loses Tie Breaker**: The first player who runs out of cards to play when their turn comes loses the game. If both players have no cards to play, the player who has to draw first next, loses.

### 2. Efficient Card Drawing

A Deque (double-ended queue) data structure is used to draw cards from the pile more efficiently. For this, an npm library (`@datastructures-js/deque`) is used for simplicity instead of implementing it from scratch.

### 3. Card Face-Up/Face-Down Mechanism

Cards are concealed (face-down) when added to the piles and are flipped and revealed (face-up) when drawn. This behavior mimics card piles and drawing in real-life card games.

### 4. Configurable Card Value Range

The maximum and minimum values of the card deck can be set to any value between 1-10 using the `.env` variables `MIN_CARD_VALUE` and `MAX_CARD_VALUE`. The default range is 1-10. The letters J, Q, K were not included for simplicity.

### 5. Card Symbols

Cards are assigned a symbol by default from the set `["Hearts", "Spades", "Clubs", "Diamonds"]`, but this can be disabled using the `.env` variable `SYMBOL_ALLOWED`.

### 6. Player Name Uniqueness

There cannot be players with the same name. A static-level data structure is used to prevent duplicate player names from being created.

### 7. Shuffled Decks

Implements Fisher-Yates shuffle algorithm to randomize cards.

---

## 🧩 Project Structure

```
Card Game/
├── src/
│   ├── models/          # Game models (Card, Deck, Player, Game, etc.)
│   ├── utils/            # Utility functions
│   ├── config.ts         # Configuration settings
│   └── index.ts          # Main entry point
├── tests/                # Test files
└── package.json          # Dependencies and scripts
```

## ⚡ How to Run the Project

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1. Install dependencies:

```bash
npm install
```

2.  Create a `.env`file with the desired configuration using the `.env.example` file.
    The game can be configured using environment variables in that file:

        - `MIN_CARD_VALUE`: Minimum card value (default: 1)
        - `MAX_CARD_VALUE`: Maximum card value (default: 10)
        - `SYMBOL_ALLOWED`: Enable card symbols (default: true)
        - `DETAILED_LOG`: Enable detailed game logging (default: true)

3.  Run the game:

```bash
npm start
```

## 🧪 How to Run Tests

### Run all tests:

```bash
npm test
```

### Run a specific test file:

```bash
npm test -- tests/card.test.ts
```

📝 **Note:** The game is limited to two players due to the complexity of handling tie rounds with tie-breaking strategies introduced.
