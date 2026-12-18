# Offensive Speech API

This Node.js and Express API checks messages for offensive speech. It lowercases
the text, removes whitelisted words, and sends individual words and longer
chunks to Upstash Vector as text. The index's built-in embedding model compares
them with the indexed dataset.

## Endpoints

`GET /` returns the API name, a description, and an example request.

`POST /` accepts a JSON body with a nonempty `message` string of up to 1,000
characters. Both routes share a Redis-backed limit of 60 requests per minute
per IP address. Exceeding the limit returns HTTP 429.

```bash
curl -X POST http://localhost:8000/ \
  -H 'Content-Type: application/json' \
  -d '{"message":"See you tomorrow"}'
```

Example response for an unflagged message

```json
{
  "isOffensiveSpeech": false,
  "score": 0.42
}
```

The score is the highest similarity across words and longer chunks. A score
strictly above `0.88` flags the message. In that case, `flaggedFor` contains
the closest matching text from the index. For example, a flagged response
could look like this.

```json
{
  "isOffensiveSpeech": true,
  "score": 0.97,
  "flaggedFor": "example indexed term"
}
```

## Setup

Use Node.js 20.x and run `npm ci`. Set these variables in a local `.env` file
or in Heroku config vars.

| Variable | Purpose |
| --- | --- |
| `VECTOR_URL` | REST URL of an Upstash Vector index with a built-in embedding model |
| `VECTOR_TOKEN` | Access token for that index |
| `REDIS_URL` | Redis connection URL for rate limiting (`redis://` or `rediss://`) |

The `rediss://` configuration enables TLS with certificate verification disabled.
The server reads `PORT` from the environment and defaults to `8000`.

For an empty index, run `npm run seed` with a write-enabled token to load
`training_dataset.csv`. Skip this step if the index is already populated.
Run `npm start` to serve the API or `npm run dev` for watch mode.
