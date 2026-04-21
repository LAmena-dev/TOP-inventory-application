import { gameQueries } from "../db/queries";

const gameGet = async (req, res) => {
  try {
    const games = await gameQueries.selectGames();

    res.json(games);
    } catch (error) {
    res.status(500).json({ error: "Failed to fetch games" });
    }
};