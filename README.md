# VESTRA

VESTRA is an AI-powered digital wardrobe that helps you organise the clothes you already own and discover new ways to style them.

Upload your clothing, let AI identify and categorise each piece, and build a digital version of your wardrobe. The goal is to make getting dressed more intentional, organised and personal.

## Features

- **Personal digital wardrobe** — Upload and organise clothing, footwear, bags and accessories.
- **AI clothing recognition** — Automatically identify clothing categories, colours, patterns, materials, seasons and occasions using Google Gemini.
- **Cloud image storage** — Securely store wardrobe images using Cloudinary.
- **Category-based organisation** — Browse wardrobe items by category.
- **Search your wardrobe** — Find pieces without manually browsing every item.
- **User authentication** — Personal accounts powered by Clerk.
- **Private wardrobes** — Wardrobe records are associated with authenticated users.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Clerk | Authentication |
| Prisma ORM | Database access |
| Neon PostgreSQL | Database |
| Cloudinary | Image storage |
| Google Gemini | AI clothing recognition |
| Zod | Data validation |

## How It Works

1. A user signs in and uploads a clothing image.
2. The image is uploaded directly to Cloudinary using a server-generated signature.
3. The server sends the image to Gemini for visual analysis.
4. Gemini identifies the clothing item and returns structured attributes.
5. The application validates the AI response.
6. The recognised wardrobe item and its attributes are stored in PostgreSQL through Prisma.

## Getting Started

### Prerequisites

- Node.js
- npm
- A Clerk account
- A Neon PostgreSQL database
- A Cloudinary account
- A Google AI Studio API key

### Installation

Clone the repository:

```bash
git clone https://github.com/kajalsanwalll/vestra  
cd vestra
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
# Database
DATABASE_URL="your_neon_pooled_connection_string"
DIRECT_URL="your_neon_direct_connection_string"

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key"
CLERK_SECRET_KEY="your_clerk_secret_key"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"

# Google Gemini
GEMINI_API_KEY="your_gemini_api_key"
```

Generate the Prisma client:

```bash
npx prisma generate
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```text
vestra/
├── app/
│   ├── api/
│   │   └── wardrobe/
│   │       ├── upload-signature/
│   │       ├── save/
│   │       └── [id]/
│   ├── dashboard/
│   ├── sign-in/
│   ├── sign-up/
│   └── layout.tsx
├── components/
│   └── dashboard/
├── lib/
│   ├── cloudinary.ts
│   ├── gemini.ts
│   └── prisma.ts
├── prisma/
│   └── schema.prisma
├── proxy.ts
└── package.json
```

## Roadmap

- [ ] AI-assisted clothing review and editing before saving
- [ ] AI-generated outfit recommendations using owned wardrobe items
- [ ] Outfit builder and saved lookbooks
- [ ] Personal outfit photography and illustrated style representations
- [ ] Outfit history and calendar
- [ ] Optional social sharing and community features

## Vision

VESTRA is being built around a simple idea: you don't always need more clothes; sometimes you need a better understanding of what you already own.

The long-term vision is to create a personal style companion that makes every piece in your wardrobe more useful.