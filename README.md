# Digital Marketing Agency Finder

A Next.js application for discovering and analyzing digital marketing agencies by location using Google Places API. Search by city, radius, and keywords to find agencies with comprehensive business information including ratings, contact details, hours, reviews, and more.

## Features

- 🔍 **Location-based search** - Find agencies within a specified radius of any city
- 🗺️ **Interactive map** - Visualize results with markers, radius circles, and info windows
- 📊 **Rich business data** - View ratings, reviews, hours, contact info, and more
- 📱 **Responsive design** - Works on desktop and mobile devices
- ⚡ **Real-time search** - Powered by Google Places API (New)

## Prerequisites

- Node.js 18+ and pnpm
- Google Cloud account with billing enabled
- Google Maps API key with required APIs enabled

## Google Cloud Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter a project name (e.g., "Agency Finder")
4. Click "Create"
5. Select your new project from the dropdown

### Step 2: Enable Required APIs

You need to enable three APIs for this application:

1. Go to [APIs & Services > Library](https://console.cloud.google.com/apis/library)
2. Enable each of the following APIs:

   **a) Geocoding API**

   - Search for "Geocoding API"
   - Click on it and press "Enable"
   - Used for: Converting city names to coordinates

   **b) Places API (New)**

   - Search for "Places API (New)" (make sure it says "New")
   - Click on it and press "Enable"
   - Used for: Searching and retrieving business information
   - ⚠️ **Important**: This is different from the legacy "Places API"

   **c) Maps JavaScript API**

   - Search for "Maps JavaScript API"
   - Click on it and press "Enable"
   - Used for: Displaying the interactive map

### Step 3: Create an API Key

1. Go to [APIs & Services > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click "Create Credentials" → "API Key"
3. Your API key will be created and displayed
4. Copy the API key (you'll need it for the `.env.local` file)

### Step 4: Restrict Your API Key (Recommended)

For security and cost control, restrict your API key:

#### Application Restrictions

1. Click on your API key to edit it
2. Under "Application restrictions":
   - For **development**: Select "HTTP referrers" and add:
     - `http://localhost:3000/*`
     - `http://localhost:*` (if using different ports)
   - For **production**: Add your production domain:
     - `https://yourdomain.com/*`

#### API Restrictions

1. Under "API restrictions":
   - Select "Restrict key"
   - Choose only the APIs this app needs:
     - ✅ Geocoding API
     - ✅ Places API (New)
     - ✅ Maps JavaScript API
2. Click "Save"

### Cost Management

Google Cloud provides:

- **$200 free credit** for new accounts
- **Monthly free tier** for each API:
  - Geocoding API: $200 free usage per month
  - Places API (New): Limited free searches
  - Maps JavaScript API: $200 free usage per month

**To avoid unexpected charges:**

1. Set up [billing alerts](https://console.cloud.google.com/billing)
2. Set a daily quota limit on each API
3. Monitor usage in the [Cloud Console](https://console.cloud.google.com/apis/dashboard)

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd find-agency

# Install dependencies
pnpm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Copy the example file
cp .env.example .env.local
```

Edit `.env.local` and add your Google API key:

```env
GOOGLE_PLACES_API_KEY=your_actual_api_key_here
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

**Note:** You can use the same API key for both variables if it has all required APIs enabled.

⚠️ **Never commit `.env.local` to version control!** It's already in `.gitignore`.

### 3. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### 4. Test the Application

1. Enter a city (e.g., "Austin, TX")
2. Set a search radius (e.g., 30 km)
3. Enter a keyword (e.g., "digital marketing")
4. Click the search icon 🔍

You should see:

- Results list on the left
- Interactive map with markers on the right
- Click any result to view detailed information

## Troubleshooting

### Map shows "Loading map..." forever

- Verify `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set in `.env.local`
- Ensure the Maps JavaScript API is enabled
- Check browser console (F12) for errors
- Restart the dev server after adding the key

### Search returns no results or errors

- Verify `GOOGLE_PLACES_API_KEY` is set correctly
- Ensure Places API (New) is enabled (not the legacy version)
- Check that billing is enabled on your Google Cloud account
- Verify API key restrictions allow localhost

### API key restrictions not working

- For HTTP referrers, use the format: `http://localhost:3000/*`
- Allow a few minutes for restriction changes to take effect
- Clear browser cache if issues persist

### Billing/quota errors

- Check your [Google Cloud billing](https://console.cloud.google.com/billing)
- Review your [API quotas](https://console.cloud.google.com/apis/dashboard)
- Ensure you haven't exceeded free tier limits

## Project Structure

```
├── app/
│   ├── api/search/route.ts    # Backend API endpoint
│   ├── page.tsx               # Main search page
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles
├── components/
│   ├── SearchForm.tsx         # Search input form
│   ├── ResultsList.tsx        # Results list display
│   ├── DetailView.tsx         # Detailed business info
│   ├── MapPane.tsx            # Google Maps component
│   └── ui/                    # Reusable UI components
├── lib/
│   ├── discovery/google.ts    # Google Places API client
│   ├── maps-loader.ts         # Maps API loader
│   └── utils.ts               # Utility functions
└── .env.local                 # Environment variables (create this)
```

## Technologies

- [Next.js 16](https://nextjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS v4](https://tailwindcss.com/) - Styling
- [Google Places API (New)](https://developers.google.com/maps/documentation/places/web-service/place-details) - Business data
- [Google Maps JavaScript API](https://developers.google.com/maps/documentation/javascript) - Interactive maps
- [Radix UI](https://www.radix-ui.com/) - Accessible components
- [Sonner](https://sonner.emilkowal.ski/) - Toast notifications

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Google Places API (New) Documentation](https://developers.google.com/maps/documentation/places/web-service/overview)
- [Google Maps JavaScript API Documentation](https://developers.google.com/maps/documentation/javascript)

## License

MIT
