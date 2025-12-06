import * as dotenv from "dotenv";
dotenv.config();
import { Game } from "./models/game";
import {
  CoinTossTieBreaker,
  FirstOutLosesTieBreaker,
} from "./models/tie-breaker";

// choose one from the options
const coinTossTieBreaker = new CoinTossTieBreaker();
const firstOutLosesTieBreaker = new FirstOutLosesTieBreaker();

const game = new Game("Player 1", "Player 2", coinTossTieBreaker);
game.playGame();
