const { z } = require("zod");

const addToWatchListSchema = z.object({
  movieId: z.string().uuid(),
  status: z.enum(["PLANNED", "WATCHING", "COMPLETED", "DROPPED"], {
    error: () => ({
      message:
        "Invalid status. Must be one of: PLANNED, WATCHING, COMPLETED, DROPPED",
    }),
  }),
  rating: z.coerce
    .number()
    .int("Rating must be an integer")
    .min(1, "Rating must be an integer between 1 and 10")
    .max(10, "Rating must be an integer between 1 and 10")
    .optional(),
  notes: z.string().optional(),
});

module.exports = { addToWatchListSchema };
