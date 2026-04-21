#! /usr/bin/env node

import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { Client } from "pg";

config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
  quiet: true,
});

const SQL = `
DROP TABLE IF EXISTS game_genres;
DROP TABLE IF EXISTS game_developers;
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS developers;
DROP TABLE IF EXISTS genre;

CREATE TABLE games (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(255) NOT NULL UNIQUE,
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  date_published DATE NOT NULL,
  add_date TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE TABLE developers (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  developer VARCHAR(255) NOT NULL,
  date_founded DATE NOT NULL,
  headquarters VARCHAR(255) NOT NULL
);

CREATE TABLE genre (
  id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  genre VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE game_developers (
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  developer_id INTEGER REFERENCES developers(id) ON DELETE CASCADE,
  PRIMARY KEY (game_id, developer_id)
);

CREATE TABLE game_genres (
  game_id INTEGER REFERENCES games(id) ON DELETE CASCADE,
  genre_id INTEGER REFERENCES genre(id) ON DELETE CASCADE,
  PRIMARY KEY (game_id, genre_id)
);

INSERT INTO games (name, quantity, date_published)
VALUES
  ('The Legend of Zelda: Breath of the Wild', 10, '2017-03-03'),
  ('Red Dead Redemption 2', 5, '2018-10-26'),
  ('God of War', 8, '2018-04-20'),
  ('The Witcher 3: Wild Hunt', 12, '2015-05-19'),
  ('Minecraft', 20, '2011-11-18'),
  ('Grand Theft Auto V', 15, '2013-09-17'),
  ('Dark Souls III', 7, '2016-03-24'),
  ('Hollow Knight', 9, '2017-02-24'),
  ('Celeste', 6, '2018-01-25'),
  ('Stardew Valley', 14, '2016-02-26'),
  ('Super Mario Odyssey', 11, '2017-10-27'),
  ('Overwatch', 13, '2016-05-24'),
  ('The Elder Scrolls V: Skyrim', 18, '2011-11-11'),
  ('Doom Eternal', 4, '2020-03-20'),
  ('Animal Crossing: New Horizons', 16, '2020-03-20'),
  ('Mega Man Battle Network', 3, '2001-03-21');

INSERT INTO developers (developer, date_founded, headquarters)
VALUES
  ('Nintendo', '1889-09-23', 'Kyoto, Japan'),
  ('Santa Monica Studio', '1999-01-01', 'Los Angeles, California, USA'),
  ('Rockstar Games', '1998-12-01', 'New York City, New York, USA'),
  ('CD Projekt Red', '2002-02-01', 'Warsaw, Poland'),
  ('Mojang Studios', '2009-05-17', 'Stockholm, Sweden'),
  ('FromSoftware', '1986-11-01', 'Tokyo, Japan'),
  ('Team Cherry', '2014-01-01', 'Adelaide, Australia'),
  ('Maddy Makes Games', '2013-01-01', 'Vancouver, Canada'),
  ('ConcernedApe', '2012-01-01', 'Seattle, Washington, USA'),
  ('Blizzard Entertainment', '1991-02-08', 'Irvine, California, USA'),
  ('Bethesda Game Studios', '2001-01-01', 'Rockville, Maryland, USA'),
  ('id Software', '1991-02-01', 'Richardson, Texas, USA'),
  ('Capcom', '1979-05-30', 'Osaka, Japan');

INSERT INTO genre (genre)
VALUES
  ('Action'),
  ('Adventure'),
  ('Role-Playing'),
  ('Simulation'),
  ('Strategy'),
  ('Sports'),
  ('Puzzle'),
  ('Idle'),
  ('Horror'),
  ('Platformer'),
  ('Racing'),
  ('Fighting'),
  ('Shooter'),
  ('Survival'),
  ('MMORPG'),
  ('Sandbox'),
  ('Stealth'),
  ('Rhythm');

INSERT INTO game_developers (game_id, developer_id)
SELECT games.id, developers.id
FROM (
  VALUES
    ('The Legend of Zelda: Breath of the Wild', 'Nintendo'),
    ('Red Dead Redemption 2', 'Rockstar Games'),
    ('God of War', 'Santa Monica Studio'),
    ('The Witcher 3: Wild Hunt', 'CD Projekt Red'),
    ('Minecraft', 'Mojang Studios'),
    ('Grand Theft Auto V', 'Rockstar Games'),
    ('Dark Souls III', 'FromSoftware'),
    ('Hollow Knight', 'Team Cherry'),
    ('Celeste', 'Maddy Makes Games'),
    ('Stardew Valley', 'ConcernedApe'),
    ('Super Mario Odyssey', 'Nintendo'),
    ('Overwatch', 'Blizzard Entertainment'),
    ('The Elder Scrolls V: Skyrim', 'Bethesda Game Studios'),
    ('Doom Eternal', 'id Software'),
    ('Animal Crossing: New Horizons', 'Nintendo'),
    ('Mega Man Battle Network', 'Capcom')
) AS game_developer_rows(game_name, developer)
JOIN games ON games.name = game_developer_rows.game_name
JOIN developers ON developers.developer = game_developer_rows.developer;

INSERT INTO game_genres (game_id, genre_id)
SELECT games.id, genre.id
FROM (
  VALUES
    ('The Legend of Zelda: Breath of the Wild', 'Action'),
    ('The Legend of Zelda: Breath of the Wild', 'Adventure'),
    ('Red Dead Redemption 2', 'Action'),
    ('Red Dead Redemption 2', 'Adventure'),
    ('God of War', 'Action'),
    ('God of War', 'Adventure'),
    ('The Witcher 3: Wild Hunt', 'Action'),
    ('The Witcher 3: Wild Hunt', 'Role-Playing'),
    ('Minecraft', 'Sandbox'),
    ('Minecraft', 'Survival'),
    ('Grand Theft Auto V', 'Action'),
    ('Grand Theft Auto V', 'Adventure'),
    ('Dark Souls III', 'Action'),
    ('Dark Souls III', 'Role-Playing'),
    ('Hollow Knight', 'Action'),
    ('Hollow Knight', 'Adventure'),
    ('Hollow Knight', 'Platformer'),
    ('Celeste', 'Platformer'),
    ('Stardew Valley', 'Simulation'),
    ('Super Mario Odyssey', 'Action'),
    ('Super Mario Odyssey', 'Adventure'),
    ('Super Mario Odyssey', 'Platformer'),
    ('Overwatch', 'Shooter'),
    ('The Elder Scrolls V: Skyrim', 'Role-Playing'),
    ('Doom Eternal', 'Action'),
    ('Doom Eternal', 'Shooter'),
    ('Animal Crossing: New Horizons', 'Simulation'),
    ('Mega Man Battle Network', 'Action'),
    ('Mega Man Battle Network', 'Role-Playing')
) AS game_genre_rows(game_name, genre)
JOIN games ON games.name = game_genre_rows.game_name
JOIN genre ON genre.genre = game_genre_rows.genre;
`;

async function main() {
  console.log("Seeding...");

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    await client.query(SQL);
  } finally {
    await client.end();
  }

  console.log("Done");
}

main();
