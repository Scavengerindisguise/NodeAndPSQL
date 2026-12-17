const express = require("express");
const {
  addToWatchList,
  updateWatchlistItem,
  removeFromWatchlist,
} = require("../controllers/watchlistController");
const authMiddleware = require("../middleware/authMiddleware");
const { addToWatchListSchema } = require("../validators/watchlistValidators");
const { validateRequest } = require("../middleware/validateRequest");

const router = express.Router();

router.use(authMiddleware);

router.post("/", validateRequest(addToWatchListSchema), addToWatchList);

// {{baseUrl}}/watchlist/:id
router.put("/:id", updateWatchlistItem);

// {{baseUrl}}/watchlist/:id
router.delete("/:id", removeFromWatchlist);

module.exports = router;
