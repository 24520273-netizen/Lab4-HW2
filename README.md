# Full-Stack Interactive Card-Swipe Deck

Hen Ho Nhung Khong Yeu Edition

UIT Web Application - Lab 4 Homework 2.

## Technology

- React 19 and Vite
- Node.js and Express
- MongoDB Community Server
- Mongoose 8
- Vitest and Supertest

## Project Structure

- client: React frontend
- server: Express backend
- MongoDB: persistent profiles and swipe history

## Prerequisites

- Node.js and npm
- Git
- MongoDB Community Server
- MongoDB Compass

## Installation

Run from the project root:

    npm.cmd ci
    npm.cmd --prefix client ci
    npm.cmd --prefix server ci

Create local environment files:

    Copy-Item client/.env.example client/.env
    Copy-Item server/.env.example server/.env

Local MongoDB URI:

    mongodb://127.0.0.1:27017/lab4_swipe

## Verification

    npm.cmd run lint
    npm.cmd run test
    npm.cmd run build

## Development Status

Project setup and architecture contracts are complete
after the initial two commits.

Swipe functionality and backend APIs are planned
for subsequent development steps.