import pool from "./pool.js";

const gameSelect = `
  SELECT
    games.id,
    games.name,
    games.quantity,
    games.date_published,
    games.add_date,
    COALESCE(
      json_agg(DISTINCT developers.developer)
        FILTER (WHERE developers.id IS NOT NULL),
      '[]'
    ) AS developers,
    COALESCE(
      json_agg(DISTINCT genre.genre)
        FILTER (WHERE genre.id IS NOT NULL),
      '[]'
    ) AS genres
  FROM games
  LEFT JOIN game_developers ON game_developers.game_id = games.id
  LEFT JOIN developers ON developers.id = game_developers.developer_id
  LEFT JOIN game_genres ON game_genres.game_id = games.id
  LEFT JOIN genre ON genre.id = game_genres.genre_id
`;

const gameGroupOrder = `
  GROUP BY games.id
  ORDER BY games.name
`;

const gameQueries = {
  async selectGames() {
    const { rows } = await pool.query(`${gameSelect} ${gameGroupOrder}`);
    return rows;
  },

  async insertGame(name, quantity, datePublished) {
    const { rows } = await pool.query(
      `INSERT INTO games (name, quantity, date_published)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, quantity, datePublished],
    );
    return rows[0];
  },

  async selectGame(id) {
    const { rows } = await pool.query(
      `${gameSelect}
       WHERE games.id = $1
       GROUP BY games.id`,
      [id],
    );
    return rows[0];
  },

  async updateGame(id, name, quantity, datePublished) {
    const { rows } = await pool.query(
      `UPDATE games
       SET name = $1, quantity = $2, date_published = $3
       WHERE id = $4
       RETURNING *`,
      [name, quantity, datePublished, id],
    );
    return rows[0];
  },

  async deleteGame(id) {
    const { rows } = await pool.query(
      "DELETE FROM games WHERE id = $1 RETURNING *",
      [id],
    );
    return rows[0];
  },
};

const developerQueries = {
  async selectDevelopers() {
    const { rows } = await pool.query("SELECT * FROM developers ORDER BY developer");
    return rows;
  },

  async insertDeveloper(developer, dateFounded, headquarters) {
    const { rows } = await pool.query(
      `INSERT INTO developers (developer, date_founded, headquarters)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [developer, dateFounded, headquarters],
    );
    return rows[0];
  },

  async selectDeveloper(id) {
    const { rows } = await pool.query(
      "SELECT * FROM developers WHERE id = $1",
      [id],
    );
    return rows[0];
  },

  async updateDeveloper(id, developer, dateFounded, headquarters) {
    const { rows } = await pool.query(
      `UPDATE developers
       SET developer = $1, date_founded = $2, headquarters = $3
       WHERE id = $4
       RETURNING *`,
      [developer, dateFounded, headquarters, id],
    );
    return rows[0];
  },

  async deleteDeveloper(id) {
    const { rows } = await pool.query(
      "DELETE FROM developers WHERE id = $1 RETURNING *",
      [id],
    );
    return rows[0];
  },
};

const genreQueries = {
  async selectGenres() {
    const { rows } = await pool.query("SELECT * FROM genre ORDER BY genre");
    return rows;
  },

  async insertGenre(genre) {
    const { rows } = await pool.query(
      "INSERT INTO genre (genre) VALUES ($1) RETURNING *",
      [genre],
    );
    return rows[0];
  },

  async selectGenre(id) {
    const { rows } = await pool.query("SELECT * FROM genre WHERE id = $1", [id]);
    return rows[0];
  },

  async updateGenre(id, genre) {
    const { rows } = await pool.query(
      "UPDATE genre SET genre = $1 WHERE id = $2 RETURNING *",
      [genre, id],
    );
    return rows[0];
  },

  async deleteGenre(id) {
    const { rows } = await pool.query(
      "DELETE FROM genre WHERE id = $1 RETURNING *",
      [id],
    );
    return rows[0];
  },
};

const gameDeveloperQueries = {
  async selectGameDevelopers() {
    const { rows } = await pool.query(`
      SELECT
        game_developers.game_id,
        games.name AS game,
        game_developers.developer_id,
        developers.developer
      FROM game_developers
      JOIN games ON games.id = game_developers.game_id
      JOIN developers ON developers.id = game_developers.developer_id
      ORDER BY games.name, developers.developer
    `);
    return rows;
  },

  async insertGameDeveloper(gameId, developerId) {
    const { rows } = await pool.query(
      `INSERT INTO game_developers (game_id, developer_id)
       VALUES ($1, $2)
       RETURNING *`,
      [gameId, developerId],
    );
    return rows[0];
  },

  async deleteGameDeveloper(gameId, developerId) {
    const { rows } = await pool.query(
      `DELETE FROM game_developers
       WHERE game_id = $1 AND developer_id = $2
       RETURNING *`,
      [gameId, developerId],
    );
    return rows[0];
  },
};

const gameGenreQueries = {
  async selectGameGenres() {
    const { rows } = await pool.query(`
      SELECT
        game_genres.game_id,
        games.name AS game,
        game_genres.genre_id,
        genre.genre
      FROM game_genres
      JOIN games ON games.id = game_genres.game_id
      JOIN genre ON genre.id = game_genres.genre_id
      ORDER BY games.name, genre.genre
    `);
    return rows;
  },

  async insertGameGenre(gameId, genreId) {
    const { rows } = await pool.query(
      `INSERT INTO game_genres (game_id, genre_id)
       VALUES ($1, $2)
       RETURNING *`,
      [gameId, genreId],
    );
    return rows[0];
  },

  async deleteGameGenre(gameId, genreId) {
    const { rows } = await pool.query(
      `DELETE FROM game_genres
       WHERE game_id = $1 AND genre_id = $2
       RETURNING *`,
      [gameId, genreId],
    );
    return rows[0];
  },
};

export {
  gameQueries,
  developerQueries,
  genreQueries,
  gameDeveloperQueries,
  gameGenreQueries,
};
