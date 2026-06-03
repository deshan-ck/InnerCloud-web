# InnerCloud Web Application

A professional services marketplace platform built with Next.js and Express.

## Project Structure

- **Client**: Next.js frontend application
- **Server**: Express.js backend API
- **Database**: PostgreSQL with Prisma ORM

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. Install server dependencies:
```bash
cd server
npm install
```

2. Install client dependencies:
```bash
cd client
npm install
```

### Running the Application

1. Start the backend server:
```bash
cd server
npm run dev
```
The server will run on http://localhost:8747

2. Start the frontend client:
```bash
cd client
npm run dev
```
The client will run on http://localhost:3000

## Environment Variables

Create `.env` files in both client and server directories with necessary configuration.

## Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL, Prisma
- **Authentication**: JWT, Firebase
- **Payment**: Stripe

## License

MIT
