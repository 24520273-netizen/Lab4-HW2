# HEARTSYNC - Full-Stack Card-Swipe Deck

Hen Ho Nhung Khong Yeu Edition

UIT Web Application - Lab 4 Homework 2.

## Overview

HEARTSYNC is a full-stack interactive profile card deck.

Users can swipe profiles using buttons, keyboard shortcuts,
mouse gestures or touch interactions.

Swipe history is persisted in MongoDB and restored after reload.

## Technology Stack

Frontend:
- React 19
- Vite
- JavaScript / JSX
- Native HTML and CSS
- React Hooks
- Pointer and Keyboard Events

Backend:
- Node.js
- Express
- MongoDB Community Server
- Mongoose 8
- REST API

Testing:
- Vitest
- React Testing Library
- Supertest
- MongoDB integration tests

## Project Structure

client/
  src/
    components/
    data/
    domain/
    hooks/
    services/
    test/

server/
  src/
    config/
    data/
    models/
    routes/
    seed.js
  tests/

## Prerequisites

- Node.js 24 or compatible
- npm
- MongoDB Community Server
- MongoDB Compass (recommended)
- Git

MongoDB must be running locally on port 27017.

## Installation

Open PowerShell in the project root.

Install root dependencies:

    npm.cmd ci

Install frontend dependencies:

    npm.cmd --prefix client ci

Install backend dependencies:

    npm.cmd --prefix server ci

## Environment Configuration

Create local environment files:

    Copy-Item server/.env.example server/.env
    Copy-Item client/.env.example client/.env

Backend environment:

    PORT=3001
    MONGODB_URI=mongodb://127.0.0.1:27017/lab4_swipe
    CLIENT_ORIGIN=http://localhost:5173

Frontend environment:

    VITE_API_URL=http://localhost:3001/api

Never commit .env files.

## Database Setup

Start MongoDB Community Server.

Seed initial profiles:

    npm.cmd --prefix server run seed

The seed script adds missing profiles without duplicating
existing records or clearing swipe history.

The database contains two main collections:

- profiles
- swipes

Use MongoDB Compass to inspect the data.

## Running the Application

Start the backend:

    npm.cmd --prefix server run dev

Start the frontend in a separate terminal:

    npm.cmd --prefix client run dev

Frontend:

    http://localhost:5173

Backend:

    http://localhost:3001

Health endpoint:

    http://localhost:3001/api/health

## REST API

GET /api/health
- Reports database connection status.

GET /api/profiles
- Returns ordered profile records.

POST /api/swipe
- Validates and persists one swipe.

Example request body:

    {"profileId":"p1","type":"LIKE"}

GET /api/swipes
- Returns persisted swipe history.

DELETE /api/swipe/:id
- Undoes the latest persisted swipe.

The history and undo endpoints extend the original
homework requirements to support persistence consistency.

## Swipe Controls

ArrowLeft:
- DISLIKE

ArrowRight:
- LIKE

ArrowUp:
- SUPER_LIKE

Backspace:
- Undo last swipe

Pointer gestures:
- Drag right more than 50px: LIKE
- Drag left more than 50px: DISLIKE

Keyboard shortcuts are ignored in editable fields.

## Derived Score

LIKE: +10

DISLIKE: -5

SUPER_LIKE: -5

SUPER_LIKE and its score are implementation assumptions.
The scoring rule follows the slide example where non-LIKE
actions subtract five points.

Score is calculated from active history and is not stored
as independent React state or as a database field.

## Persistence and Undo

The application loads profiles and persisted history
from the backend.

Successful swipe operations create MongoDB records.

Undo removes the latest swipe record.

Reloading the page reconstructs the queue and score
from persisted history.

Concurrent interactions are guarded to avoid duplicate swipes.

## Testing

Run all checks from the project root:

    npm.cmd run lint
    npm.cmd run test
    npm.cmd run build

The backend integration tests use isolated temporary
MongoDB databases and require MongoDB to be available.

Do not run integration tests against production data.

## Accessibility

- Semantic HTML
- Accessible button labels
- Visible focus indicators
- Keyboard navigation
- Skip-to-content link
- Loading, empty and error states
- Reduced-motion support
- Responsive layout

## Limitations

This project is a single-user educational demonstration.

Authentication, multi-user isolation, distributed locking,
advanced swipe animations and production deployment
are outside the required homework scope.

## Documentation

- project-rules.md
- TASK_DECOMPOSITION.md
- AI_FAILURE_AUDIT.md
- docs/TEST_EVIDENCE.md

## Course Information

University of Information Technology (UIT)
Web Application - Lab 4 Homework 2