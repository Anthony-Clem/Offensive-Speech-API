# Offensive Speech API

A Node.js API service that detects offensive speech in text using vector similarity search with Upstash Vector database and semantic text analysis.

## Overview

This API provides real-time offensive speech detection by leveraging vector embeddings and semantic similarity matching. The system uses a curated dataset of profanity and offensive terms, processes them into vector embeddings, and stores them in Upstash Vector for fast similarity searches. When analyzing input text, the API performs semantic chunking and vector similarity comparison to identify potentially offensive content.

## Features

- **Real-time Detection**: Fast offensive speech detection using vector similarity search
- **Semantic Analysis**: Uses LangChain's RecursiveCharacterTextSplitter for intelligent text chunking
- **Configurable Threshold**: Adjustable detection sensitivity (default: 0.95)
- **Whitelist Support**: Built-in whitelist for mild swear words that shouldn't be flagged
- **Detailed Response**: Returns detection status, confidence score, and specific flagged words
- **RESTful API**: Simple JSON-based API endpoint for easy integration
- **Vector Database**: Powered by Upstash Vector for scalable and fast similarity searches

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Vector Database**: Upstash Vector
- **Text Processing**: LangChain RecursiveCharacterTextSplitter
- **Dataset**: @dsojevic/profanity-list
- **Data Format**: CSV for dataset generation and seeding

## Dataset Generation & Seeding

### Dataset Source
The API uses the `@dsojevic/profanity-list` package as the base dataset for offensive terms. This comprehensive list is processed and converted into a CSV format for easier manipulation and seeding.

### Generation Process
1. **Import**: Load profanity terms from the npm package
2. **Processing**: Convert terms into structured CSV format
3. **Enhancement**: Apply semantic chunking using LangChain's text splitter
4. **Vectorization**: Generate embeddings for each term/phrase
5. **Storage**: Seed the processed data into Upstash Vector database

### Seeding Steps
```bash
# Generate the CSV dataset
npm run generate-dataset

# Seed the dataset into Upstash Vector
npm run seed-database
```

## API Endpoint

### POST `/`

Analyzes input text for offensive speech content.

#### Request Body
```json
{
  "message": "Your text to analyze here"
}
```

#### Response Format
```json
{
  "isOffensive": boolean,
  "score": number,
  "flaggedFor": string,
}
```

#### Response Fields
- `isOffensive`: Boolean indicating if offensive content was detected
- `score`: Confidence score (0.0 - 1.0) of the highest matching offensive term
- `flaggedFor`: The word/phrase that was flagged

#### Example Response
```json
{
  "isOffensive": true,
  "score": 0.97,
  "flaggedFor": "inappropriate_term",
}
```

## How It Works

### Detection Process
1. **Input Processing**: Incoming message is received via POST request
2. **Text Chunking**: LangChain's RecursiveCharacterTextSplitter breaks the text into semantic chunks
3. **Vector Search**: Each chunk is converted to embeddings and compared against the Upstash Vector database
4. **Similarity Matching**: The system finds the closest matching offensive terms using cosine similarity
5. **Threshold Check**: Matches above the 0.95 threshold are considered offensive
6. **Whitelist Filter**: Results are filtered against the whitelist of acceptable mild terms
7. **Response Generation**: API returns detection status, scores, and flagged terms

### Whitelist Logic
The API includes a configurable whitelist for mild swear words that are commonly used in casual conversation and shouldn't trigger offensive speech detection. This helps reduce false positives while maintaining detection accuracy for truly offensive content.

### Semantic Chunking
Using LangChain's RecursiveCharacterTextSplitter ensures that:
- Context is preserved during text analysis
- Multi-word offensive phrases are properly detected
- Processing efficiency is optimized for various text lengths

## Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Upstash Vector database account
- Upstash Vector URL and authentication token

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd offensive-speech-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   VECTOR_URL=your_upstash_vector_url
   VECTOR_TOKEN=your_upstash_vector_token
   REDIS_URL=your_redis_url
   PORT=8000
   ```

4. **Generate and Seed Dataset**
   ```bash
   # Generate CSV dataset from profanity list
   npm run generate-dataset
   
   # Seed the dataset into Upstash Vector
   npm run seed-database
   ```

5. **Start the Server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VECTOR_URL` | Upstash Vector database URL | Yes | - |
| `VECTOR_TOKEN` | Upstash Vector authentication token | Yes | - |
| `PORT` | Server port number | No | 8000 |
| `REDIS_URL` | Upstash Redis Url | Yes | - |

### API Testing
```bash
curl -X POST http://localhost:8000/ \
  -H "Content-Type: application/json" \
  -d '{"message": "Your test message here"}'
```

## Notes

### Performance Considerations
- Vector similarity search is optimized for speed but may have slight latency on first request
- Consider implementing caching for frequently analyzed phrases
- Monitor Upstash Vector usage and rate limits

### Accuracy & Limitations
- Detection accuracy depends on the quality of the base dataset
- Context-dependent offensive speech may require manual review
- The 0.95 threshold balances false positives vs. false negatives
- Regularly update the dataset to include new offensive terms

### Security & Privacy
- Input messages are not stored permanently
- Consider implementing rate limiting for production use
- Sanitize and validate all input data
- Review logs regularly for potential misuse

### Customization
- Modify the whitelist in the configuration to suit your use case
- Adjust the detection threshold based on your sensitivity requirements
- Extend the dataset with domain-specific offensive terms
- Implement custom preprocessing logic for specialized text formats

## License

MIT License - see LICENSE file for details.

---

**Disclaimer**: This tool is designed to assist with content moderation but should not be the sole method for detecting offensive speech. Human oversight and regular model updates are recommended for production applications.
