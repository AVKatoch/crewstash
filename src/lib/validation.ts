import { z } from "zod";

// Shared numeric bounds for user-submitted dollar amounts — generous enough
// for any real startup's cash/spend, tight enough to reject overflow-style
// garbage (Infinity, NaN, absurdly large values) before it reaches the DB
// or a downstream calculation.
const MAX_MONEY = 1_000_000_000;

export const money = () => z.coerce.number().finite().min(0).max(MAX_MONEY);

export const signedMoney = () =>
  z.coerce.number().finite().min(-MAX_MONEY).max(MAX_MONEY);
