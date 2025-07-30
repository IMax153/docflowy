# Docflowy

A powerful document processing and analysis platform that intelligently extracts, embeds, and manages documents with AI-powered search capabilities.

## Overview

Docflowy provides a complete document processing pipeline that:
- Uploads and stores documents in cloud storage (S3)
- Extracts text content from various document formats
- Generates semantic embeddings using OpenAI
- Stores vectors in Qdrant for fast similarity search
- Provides intelligent document analysis and metadata extraction

## Architecture

The project is built as a monorepo with multiple applications:

- **API** (`apps/api/`) - Core document processing service built with Effect-TS
- **MCP Server** (`apps/mcp-server/`) - Model Context Protocol server integration

### Tech Stack

- **Runtime**: Bun
- **Framework**: Effect-TS for functional programming
- **Storage**: AWS S3 for document storage
- **Vector Database**: Qdrant for embedding storage and search
- **AI**: OpenAI for embeddings and analysis
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Bun runtime
- Access to S3, OpenAI, and Qdrant services

### Installation

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Start API only
bun run api:dev
```

### Configuration

Set up your environment variables for:
- AWS S3 credentials
- OpenAI API key
- Qdrant connection details

## Features

- **Document Upload**: Support for multiple document formats
- **Text Extraction**: Intelligent parsing of document content
- **Semantic Search**: Vector-based document similarity search
- **Metadata Analysis**: AI-powered document analysis and categorization
- **RESTful API**: Clean HTTP interface for all operations

## Development

```bash
# Run all apps in development mode
bun run dev

# Build all apps
bun run build

# Run tests
bun run test
```

## Contributing

This project uses Effect-TS for functional programming patterns and type-safe error handling. Please follow the existing code patterns when contributing.

## Test
```sh
# Upload
curl -X POST http://localhost:3000/docs/upload -F "file=@README.md" -v

# Search
```