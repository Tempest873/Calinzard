# f24-calinzard

## Description

Calinzard is an AI-powered email assistant that automatically extracts event information from your inbox and syncs it with your calendar. Here's how it works:

1. Securely connects to students' Gmail accounts via OAuth.
2. Utilizes Llama 3.1 8B to analyze emails and extract event information.
3. Presents a categorized, curated list of academic and extracurricular opportunities.
4. With one click, syncs approved events to Google Calendar.

No more manual data entry, no more missed opportunities. Calinzard ensures you're always in the loop, saving you hours each week and helping you stay on top of your busy student life.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Inspiration

In today's fast-paced academic environment, students are inundated with emails about meetings, workshops, study groups, and extracurricular activities. Managing this constant influx of information is not just time-consuming—it's a bottleneck to campus engagement. Calinzard was born from a vision to revolutionize how students interact with their educational ecosystem, transforming email overload into streamlined opportunity.

## How we built it
- Next.js 15 with React for a dynamic, responsive frontend
- tRPC and TanStack Query for end-to-end typesafe data management
- Supabase for real-time database capabilities and authentication
- Vercel AI SDK integrated with Llama 3.1 8B for powerful, efficient text analysis
- Gmail and GCal APIs for secure email and calendar integration
- Cloudflare Workers and Pages for serverless processing, API interactions, and orchestrating data flow between services

This tech stack enables Calinzard to process complex data swiftly while providing a seamless user experience.

## What's next for Calinzard

Our vision for Calinzard extends beyond individual calendar management:

1. Developing a recommendation system for academic events based on a student's major and interests.
2. Creating a collaborative platform for student organizations to share and manage events.
3. Implementing image processing to extract event details from posters or flyers attached to emails.
4. Expanding our calendar integration to support platforms beyond Google Calendar.
5. Refining our AI model to improve accuracy and handle more complex event descriptions.

Calinzard is poised to become an indispensable tool in higher education, streamlining time management for students. We envision it as a central hub for campus event scheduling, with future features like event recommendations and shared calendars for student organizations. We can't wait to see how it transforms the way students manage their time and engage with their communities!

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── (app)/             # App-related routes and components
│   ├── api/               # API routes
│   └── components/        # Shared React components
├── lib/                   # Core library code
│   ├── api/              # API-related functionality
│   ├── trpc/             # tRPC router definitions
│   └── utils/            # Shared utilities
└── types/                # TypeScript type definitions
```

## Development Guide

### Environment Setup

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Fill in the required environment variables in the `.env` file

3. Install dependencies:
```bash
bun install
```

4. Start the development server:
```bash
bun dev
```

### Adding New Features

1. Create a new branch:
```bash
git checkout -b feature/your-feature-name
```

2. Follow the established code structure:
- Place new components in `src/app/components`
- Add new API routes in `src/app/api`
- Define new tRPC procedures in `src/lib/trpc/routers`

3. Write tests for your changes
4. Submit a pull request

## Testing

The project uses Vitest for testing. Test files are located next to the files they test with the naming pattern `*.test.ts`.

### Setting up the test environment

1. Install PostgreSQL locally if you haven't already:
```bash
# For macOS using Homebrew
brew install postgresql@14

# For Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql-14
```

2. Start PostgreSQL service:
```bash
# For macOS
brew services start postgresql@14

# For Ubuntu/Debian
sudo service postgresql start
```

3. Create test database and user:
```bash
# Connect to PostgreSQL
psql postgres

# Create test database and user (run these commands in psql)
CREATE DATABASE vitest_db;
CREATE USER "user" WITH PASSWORD 'pass';
\c vitest_db
GRANT ALL PRIVILEGES ON SCHEMA public TO "user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO "user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO "user";
```

4. Verify connection:

```bash
psql -U user -d vitest_db -h localhost
# When prompted, enter the password: pass
```

### Running Tests

Once your test database is set up, you can run the test suite:

```bash
bun run test
```

To generate and view a coverage report:
```bash
bun run coverage    # Generates coverage report
```

Note: Coverage reports may show lower percentages than expected, as many TypeScript files contain React components and UI-related code that are challenging to test traditionally. This is normal for frontend applications, where visual and interactive elements often require specialized testing approaches beyond unit tests.

This will execute all tests using Vitest. The test suite includes:
- Email processing and extraction tests
- Gmail API integration tests
- Database operations tests
- tRPC router functionality tests


### Writing Tests

1. Backend Service Tests
- Create test files next to the file being tested
- Follow the naming convention: `[feature].test.ts`
- Import test utilities from `src/lib/trpc/test/setup.ts`

Example of a test:

```typescript
import { describe, it, expect } from 'vitest';
import { createTestContext } from '~/lib/trpc/test/setup';

describe('Email Processing', () => {
  const ctx = createTestContext();

  it('should extract event details from email', async () => {
    const result = await ctx.caller.emails.processEmail({
      id: 'test-email-id',
      subject: 'Team Meeting',
      body: 'Meeting on Monday at 2pm'
    });
    
    expect(result).toMatchObject({
      type: 'meeting',
      datetime: expect.any(Date)
    });
  });
});
```

### Continuous Integration

Our CI pipeline automatically runs:

1. Unit tests and integration tests
2. Type checking
3. Linting
4. Build verification

Run checks locally before pushing:
```bash
bun run test        # Run all tests
bun run test:watch  # Run tests in watch mode
bun run format      # Run formatting
bun run lint        # Run linting
```

## Deployment

### Production Deployment

1. Set up a Vercel project:
```bash
vercel login
vercel link
```

2. Configure production environment variables in Vercel dashboard

3. Deploy:
```bash
vercel deploy --prod
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

Please ensure your PR:
- Includes tests for new functionality
- Updates documentation as needed
- Follows the established code style
- Includes a clear description of changes

