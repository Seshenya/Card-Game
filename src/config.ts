import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const parseMinValue = (): number => {
  const value = typeof process !== "undefined" && process.env.MIN_CARD_VALUE 
    ? parseInt(process.env.MIN_CARD_VALUE) 
    : 1;
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new Error(`MIN_CARD_VALUE must be an integer between 1 and 10. Got: ${value}`);
  }
  return value;
};

const parseMaxValue = (): number => {
  const value = typeof process !== "undefined" && process.env.MAX_CARD_VALUE 
    ? parseInt(process.env.MAX_CARD_VALUE) 
    : 10;
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new Error(`MAX_CARD_VALUE must be an integer between 1 and 10. Got: ${value}`);
  }
  return value;
};

export const MIN_CARD_VALUE = parseMinValue();
export const MAX_CARD_VALUE = parseMaxValue();

export const symbolAllowed =
  typeof process !== "undefined" && process.env.SYMBOL_ALLOWED === "true";

export const detailedLog =
  typeof process !== "undefined" && process.env.DETAILED_LOG === "true";
