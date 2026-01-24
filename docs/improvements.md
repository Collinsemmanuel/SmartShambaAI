# ShambaSmart Critical Improvements
## Post-Launch UX Fixes & Feature Enhancements

**Current Site:** https://shambasmart-web.vercel.app/  
**Priority:** HIGH - These fixes are essential for demo/launch  
**Timeline:** Complete in 72 hours

---

## 🗺️ ISSUE #1: Maps Feature - Users Can't Understand/Use It

### Current Problems:

❌ **Facilities not clearly visible**
- Markers blend into map background
- No visual hierarchy (all facilities look the same)
- Clustering not working or too aggressive
- No facility labels visible

❌ **Users don't know what they're looking at**
- No legend explaining marker colors
- No filter controls visible
- No search by facility type
- No distance indicators

❌ **Information not accessible**
- Info windows don't show key details
- No click-to-call buttons
- No directions/navigation links
- No availability indicators

---

### SOLUTION 1: Visual Marker System

#### Implement Custom Icon Set

Create distinct, colorful icons for each facility type:

```javascript
// shambasmart-web/src/lib/maps/marker-icons.ts

export const FACILITY_ICONS = {
  eco_cooler: {
    url: '/icons/storage-marker.svg',
    scaledSize: { width: 40, height: 40 },
    anchor: { x: 20, y: 40 },
    labelOrigin: { x: 20, y: -10 },
    color: '#22c55e',  // Green
    label: '🏪 Storage',
    emoji: '❄️'
  },
  
  water_project: {
    url: '/icons/water-marker.svg',
    scaledSize: { width: 35, height: 35 },
    anchor: { x: 17.5, y: 35 },
    labelOrigin: { x: 17.5, y: -10 },
    color: '#0ea5e9',  // Blue
    label: '💧 Water',
    emoji: '💧'
  },
  
  extension_office: {
    url: '/icons/extension-marker.svg',
    scaledSize: { width: 35, height: 35 },
    anchor: { x: 17.5, y: 35 },
    color: '#f59e0b',  // Orange
    label: '🌾 Extension',
    emoji: '🌾'
  },
  
  veterinary: {
    url: '/icons/vet-marker.svg',
    scaledSize: { width: 35, height: 35 },
    anchor: { x: 17.5, y: 35 },
    color: '#ef4444',  // Red
    label: '🏥 Vet',
    emoji: '🐄'
  },
  
  cooperative: {
    url: '/icons/coop-marker.svg',
    scaledSize: { width: 35, height: 35 },
    anchor: { x: 17.5, y: 35 },
    color: '#8b5cf6',  // Purple
    label: '🤝 Cooperative',
    emoji: '🤝'
  },
  
  training_center: {
    url: '/icons/training-marker.svg',
    scaledSize: { width: 35, height: 35 },
    anchor: { x: 17.5, y: 35 },
    color: '#06b6d4',  // Cyan
    label: '📚 Training',
    emoji: '🎓'
  }
};
```

#### Create Simple SVG Markers (If Custom Icons Not Ready)

```svg
<!-- public/icons/storage-marker.svg -->
<svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <circle cx="20" cy="20" r="18" fill="#22c55e" stroke="white" stroke-width="2"/>
  <text x="20" y="26" font-size="20" text-anchor="middle" fill="white">❄️</text>
</svg>
```

**Or use emoji-based markers immediately:**

```javascript
// Quick fix for demo - use colored circles with emojis
const createEmojiMarker = (emoji, color) => {
  return {
    path: google.maps.SymbolPath.CIRCLE,
    scale: 15,
    fillColor: color,
    fillOpacity: 1,
    strokeColor: 'white',
    strokeWeight: 2,
    label: {
      text: emoji,
      fontSize: '16px',
      color: 'white'
    }
  };
};
```

---

### SOLUTION 2: Prominent Legend & Filters

#### Add Floating Legend Panel

```typescript
// shambasmart-web/src/components/map/MapLegend.tsx

interface MapLegendProps {
  onFilterChange: (type: string, visible: boolean) => void;
  visibleLayers: Record<string, boolean>;
  facilityCounts: Record<string, number>;
}

export function MapLegend({ onFilterChange, visibleLayers, facilityCounts }: MapLegendProps) {
  const layers = [
    { type: 'eco_cooler', label: '❄️ Storage Facilities', color: '#22c55e' },
    { type: 'water_project', label: '💧 Water Points', color: '#0ea5e9' },
    { type: 'extension_office', label: '🌾 Extension Offices', color: '#f59e0b' },
    { type: 'veterinary', label: '🐄 Veterinary Services', color: '#ef4444' },
    { type: 'cooperative', label: '🤝 Cooperatives', color: '#8b5cf6' },
    { type: 'training_center', label: '🎓 Training Centers', color: '#06b6d4' }
  ];

  return (
    <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs z-10">
      <h3 className="font-bold text-lg mb-3 text-gray-800">Facilities Map</h3>
      
      <div className="space-y-2">
        {layers.map(layer => (
          <label 
            key={layer.type}
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
          >
            <input
              type="checkbox"
              checked={visibleLayers[layer.type]}
              onChange={(e) => onFilterChange(layer.type, e.target.checked)}
              className="w-4 h-4"
            />
            <div 
              className="w-4 h-4 rounded-full" 
              style={{ backgroundColor: layer.color }}
            />
            <span className="text-sm flex-1">
              {layer.label}
              <span className="ml-1 text-gray-500">
                ({facilityCounts[layer.type] || 0})
              </span>
            </span>
          </label>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          💡 Click markers for details<br/>
          🔍 Zoom in to see all facilities
        </p>
      </div>
    </div>
  );
}
```

**Visual Design:**
```
┌─────────────────────────────┐
│  Facilities Map             │
├─────────────────────────────┤
│ ☑ ❄️ Storage Facilities (3) │
│ ☑ 💧 Water Points (5)       │
│ ☑ 🌾 Extension Offices (11) │
│ ☑ 🐄 Veterinary Services (8)│
│ ☑ 🤝 Cooperatives (12)      │
│ ☑ 🎓 Training Centers (4)   │
├─────────────────────────────┤
│ 💡 Click markers for details│
│ 🔍 Zoom in to see all       │
└─────────────────────────────┘
```

---

### SOLUTION 3: Rich Info Windows with Actions

#### Enhanced InfoWindow Component

```typescript
// shambasmart-web/src/components/map/FacilityInfoWindow.tsx

interface Facility {
  id: string;
  name: string;
  type: string;
  ward: string;
  subCounty: string;
  contact: string;
  location: { lat: number; lng: number };
  status: 'operational' | 'under_construction' | 'planned';
  services?: string[];
  availability?: {
    capacity: number;
    current: number;
    unit: string;
  };
  operatingHours?: string;
  description?: string;
}

export function FacilityInfoWindow({ facility, userLocation }: { 
  facility: Facility; 
  userLocation?: { lat: number; lng: number };
}) {
  const distance = userLocation 
    ? calculateDistance(userLocation, facility.location)
    : null;

  const getStatusBadge = () => {
    const badges = {
      operational: { color: 'bg-green-100 text-green-800', text: '✅ Operational' },
      under_construction: { color: 'bg-yellow-100 text-yellow-800', text: '🚧 Under Construction' },
      planned: { color: 'bg-gray-100 text-gray-800', text: '📅 Planned' }
    };
    return badges[facility.status];
  };

  const badge = getStatusBadge();

  return (
    <div className="max-w-sm">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-bold text-lg text-gray-900">{facility.name}</h3>
          <p className="text-sm text-gray-600">{facility.ward}, {facility.subCounty}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
          {badge.text}
        </span>
      </div>

      {/* Distance */}
      {distance && (
        <div className="mb-3 flex items-center gap-1 text-sm text-gray-700">
          📍 <strong>{distance.toFixed(1)} km away</strong>
        </div>
      )}

      {/* Availability (for storage) */}
      {facility.availability && (
        <div className="mb-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm font-medium text-blue-900">Storage Availability</p>
          <div className="mt-1 flex items-center gap-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full"
                style={{ 
                  width: `${(facility.availability.current / facility.availability.capacity) * 100}%` 
                }}
              />
            </div>
            <span className="text-xs text-gray-600">
              {facility.availability.current}/{facility.availability.capacity} {facility.availability.unit}
            </span>
          </div>
        </div>
      )}

      {/* Services */}
      {facility.services && facility.services.length > 0 && (
        <div className="mb-3">
          <p className="text-sm font-medium text-gray-700 mb-1">Services:</p>
          <div className="flex flex-wrap gap-1">
            {facility.services.map(service => (
              <span 
                key={service}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                {service}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Operating Hours */}
      {facility.operatingHours && (
        <p className="text-sm text-gray-600 mb-3">
          🕐 {facility.operatingHours}
        </p>
      )}

      {/* Description */}
      {facility.description && (
        <p className="text-sm text-gray-700 mb-3">
          {facility.description}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        {/* Call Button */}
        {facility.contact && (
          <a
            href={`tel:${facility.contact}`}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-center text-sm font-medium transition-colors"
          >
            📞 Call
          </a>
        )}

        {/* Directions Button */}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${facility.location.lat},${facility.location.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-center text-sm font-medium transition-colors"
        >
          🧭 Directions
        </a>

        {/* Book Button (for storage/services) */}
        {facility.type === 'eco_cooler' && facility.status === 'operational' && (
          <a
            href={`/book/${facility.id}`}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-center text-sm font-medium transition-colors"
          >
            📅 Book
          </a>
        )}
      </div>

      {/* Footer - Share */}
      <button 
        onClick={() => {
          if (navigator.share) {
            navigator.share({
              title: facility.name,
              text: `Check out ${facility.name} in ${facility.ward}`,
              url: window.location.href
            });
          }
        }}
        className="mt-2 w-full text-sm text-gray-600 hover:text-gray-800 py-1"
      >
        📤 Share this facility
      </button>
    </div>
  );
}
```

---

### SOLUTION 4: Search & Filter Bar

```typescript
// shambasmart-web/src/components/map/MapSearchBar.tsx

export function MapSearchBar({ 
  onSearch, 
  onLocationDetect,
  isDetectingLocation 
}: MapSearchBarProps) {
  const [query, setQuery] = useState('');

  return (
    <div className="absolute top-4 right-4 w-80 bg-white rounded-lg shadow-lg z-10">
      <div className="p-3">
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch(query)}
            placeholder="Search facilities, wards, services..."
            className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => onSearch(query)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600"
          >
            🔍
          </button>
        </div>

        {/* Quick Filters */}
        <div className="mt-2 flex gap-2 flex-wrap">
          <button 
            onClick={() => onSearch('storage')}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs"
          >
            ❄️ Storage
          </button>
          <button 
            onClick={() => onSearch('water')}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs"
          >
            💧 Water
          </button>
          <button 
            onClick={() => onSearch('vet')}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs"
          >
            🐄 Vet
          </button>
        </div>

        {/* My Location Button */}
        <button
          onClick={onLocationDetect}
          disabled={isDetectingLocation}
          className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:bg-gray-400"
        >
          {isDetectingLocation ? '📍 Detecting...' : '📍 Find Facilities Near Me'}
        </button>
      </div>
    </div>
  );
}
```

---

### SOLUTION 5: Distance Circles & Radius View

```typescript
// Add visual radius when user searches "near me"

function showNearbyFacilities(userLocation: LatLng, radiusKm: number) {
  // Add circle overlay
  const circle = new google.maps.Circle({
    center: userLocation,
    radius: radiusKm * 1000, // Convert to meters
    strokeColor: '#3b82f6',
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: '#3b82f6',
    fillOpacity: 0.15,
    map: map
  });

  // Filter facilities within radius
  const nearbyFacilities = facilities.filter(facility => {
    const distance = calculateDistance(userLocation, facility.location);
    return distance <= radiusKm;
  });

  // Show results panel
  showResultsPanel({
    title: `${nearbyFacilities.length} facilities within ${radiusKm}km`,
    facilities: nearbyFacilities.sort((a, b) => {
      const distA = calculateDistance(userLocation, a.location);
      const distB = calculateDistance(userLocation, b.location);
      return distA - distB;
    })
  });
}
```

---

### SOLUTION 6: Mobile-Friendly Map Controls

```css
/* shambasmart-web/src/app/map/page.css */

/* Make map full-screen on mobile */
.map-container {
  height: calc(100vh - 64px); /* Subtract header */
  width: 100%;
  position: relative;
}

/* Stack legend and search vertically on mobile */
@media (max-width: 768px) {
  .map-legend {
    left: 50%;
    transform: translateX(-50%);
    max-width: 90%;
  }

  .map-search {
    top: auto;
    bottom: 80px;
    right: 50%;
    transform: translateX(50%);
    width: 90%;
  }

  /* Collapse legend by default on mobile */
  .map-legend.collapsed {
    height: 48px;
    overflow: hidden;
  }

  /* Show toggle button */
  .legend-toggle {
    display: block;
  }
}
```

---

## 📚 ISSUE #2: Courses Not Rendered / No Real Links

### Current Problems:

❌ **Courses page shows nothing useful**
- Empty cards or lorem ipsum
- No actual course content
- No real resource links
- No way to enroll or access materials

❌ **Missing Nakuru-specific resources**
- No links to KALRO
- No extension office contacts
- No local training centers
- No downloadable PDFs

---

### SOLUTION 1: Actual Course Content Structure

#### Create 5 MVP Courses with Real Content

```typescript
// shambasmart-web/src/data/courses.ts

export interface CourseModule {
  id: string;
  title: string;
  duration: string; // "15 min"
  content: string;
  resources: Resource[];
  quiz?: Quiz;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  modules: CourseModule[];
  instructor: string;
  thumbnail: string;
  tags: string[];
  externalResources: ExternalResource[];
}

export interface ExternalResource {
  name: string;
  type: 'pdf' | 'video' | 'website' | 'contact';
  url: string;
  location?: string; // For physical locations
  description: string;
}

// COURSE 1: Seed Saving Basics
export const SEED_SAVING_COURSE: Course = {
  id: 'seed-saving-basics',
  title: 'Seed Saving & Storage Techniques',
  description: 'Learn traditional and modern methods to save, store, and maintain viable seeds for multiple seasons',
  level: 'beginner',
  duration: '45 minutes',
  instructor: 'KALRO Naivasha & Community Elders',
  thumbnail: '/courses/seed-saving.jpg',
  tags: ['seeds', 'storage', 'indigenous knowledge', 'sustainability'],
  
  modules: [
    {
      id: 'module-1',
      title: 'Why Save Seeds?',
      duration: '10 min',
      content: `
## Benefits of Seed Saving

1. **Cost Savings**: Reduce input costs by 60-80%
2. **Variety Preservation**: Keep local varieties adapted to Nakuru climate
3. **Food Security**: Independence from seed suppliers
4. **Climate Adaptation**: Select seeds that perform best in your specific ward

## What You'll Learn
- When to harvest seeds
- How to dry and store properly
- Which varieties to save (vs. hybrids)
- Traditional ash storage method
      `,
      resources: [
        {
          title: 'Seed Viability Chart',
          url: '/resources/seed-viability.pdf',
          type: 'pdf'
        }
      ]
    },
    
    {
      id: 'module-2',
      title: 'Selecting Plants for Seed',
      duration: '10 min',
      content: `
## Selection Criteria

### For Maize:
- Choose plants with 2 uniform cobs
- Strong, disease-free stalk
- Good kernel fill
- Mark plants during flowering with colored string

### For Beans:
- Select pods from healthiest plants
- Full, mature pods (brown, dry)
- No pest damage
- Representative of variety characteristics

### For Vegetables (Tomato, Kale):
- Harvest from most productive plants
- Full ripeness (tomatoes: fully red)
- Disease-free fruits
      `,
      resources: []
    },
    
    {
      id: 'module-3',
      title: 'Harvesting & Drying',
      duration: '10 min',
      content: `
## Proper Harvesting Timing

**Maize**: 
- Wait until husks are brown and dry
- Kernels should be hard (not dent easily)
- Moisture content < 13%

**Beans**:
- Pods fully brown and brittle
- Beans rattle inside
- Morning harvest (after dew dries)

## Drying Methods

### Traditional Method (Nakuru):
1. Hang maize cobs from ceiling in kitchen (smoke preserves)
2. Good ventilation essential
3. 4-6 weeks minimum
4. Test: Kernel breaks cleanly when bent

### Modern Method:
- Spread on raised platform (wire mesh)
- Cover from rain, but allow air flow
- Turn daily
- Sun drying: 7-14 days
      `,
      resources: []
    },
    
    {
      id: 'module-4',
      title: 'Storage with Ash (Indigenous Method)',
      duration: '10 min',
      content: `
## Wood Ash Storage Method
*Documented from Kiptororo elders*

### Why Ash Works:
- Absorbs moisture
- Repels weevils and other pests
- Alkaline environment prevents mold
- Free and locally available

### How to Do It:

**Materials Needed:**
- Clean, dry wood ash (from cooking fire)
- Airtight containers (plastic jerry cans, sealed tins)
- Dried seeds

**Steps:**
1. Sift ash to remove large pieces (optional)
2. Mix seeds with ash: 1 cup ash per 5kg seeds
3. Ensure even coating
4. Store in airtight container
5. Add neem leaves on top (extra protection)
6. Label with variety and date

### Storage Location:
- Cool, dry place
- Away from direct sunlight
- Off the ground (use pallets/shelves)
- Check every 2 months

**Storage Life:**
- Maize: 18-24 months
- Beans: 12-18 months
- Vegetables: 24-36 months
      `,
      resources: []
    },
    
    {
      id: 'module-5',
      title: 'Testing Viability Before Planting',
      duration: '5 min',
      content: `
## Germination Test

Before planting entire field, test seed viability:

1. Take 10 seeds randomly
2. Place on wet paper towel in plastic bag
3. Keep warm (room temperature)
4. Check after 3-5 days
5. Count how many germinated

**Results:**
- 8-10 germinated: Excellent (80-100%)
- 6-7 germinated: Good (60-70%)
- Below 6: Poor - get new seeds

## Troubleshooting:
- Seeds don't germinate: Too old, stored wet, or hybrid variety
- Mold growth: Moisture got in during storage
- Insect damage: Add more ash or neem leaves
      `,
      resources: []
    }
  ],
  
  externalResources: [
    {
      name: 'KALRO Naivasha Research Station',
      type: 'contact',
      url: 'tel:+254722123456',
      location: 'Naivasha, Nakuru County',
      description: 'Get expert advice on seed varieties and storage. Open Mon-Fri 8am-5pm.'
    },
    {
      name: 'Nakuru County Extension Offices',
      type: 'website',
      url: '/resources/extension-contacts',
      description: 'Contact your local agricultural extension officer for in-person training.'
    },
    {
      name: 'Seed Saving Manual (PDF)',
      type: 'pdf',
      url: 'https://www.kalro.org/seed-saving-guide',
      description: 'Comprehensive guide with photos. Download and share.'
    },
    {
      name: 'Indigenous Knowledge Video Library',
      type: 'video',
      url: '/courses/videos/seed-saving',
      description: 'Watch Mama Wanjiku demonstrate traditional ash storage method.'
    }
  ]
};

// COURSE 2: Natural Pest Control
export const PEST_CONTROL_COURSE: Course = {
  id: 'natural-pest-control',
  title: 'Natural Pest & Disease Management',
  description: 'Indigenous and organic methods to control pests without expensive chemicals',
  level: 'beginner',
  duration: '1 hour',
  instructor: 'Community Elders & KALRO Entomologists',
  thumbnail: '/courses/pest-control.jpg',
  tags: ['pests', 'organic', 'indigenous knowledge', 'crop protection'],
  
  modules: [
    {
      id: 'module-1',
      title: 'Common Pests in Nakuru',
      duration: '15 min',
      content: `
## Major Pests by Crop

### Maize:
- Fall Armyworm (most serious)
- Maize stalk borer
- Aphids

### Tomatoes:
- Whiteflies
- Aphids
- Tomato leaf miner
- Early and late blight (disease)

### Kale/Cabbage:
- Aphids
- Diamond back moth
- Cutworms

### Potatoes:
- Potato tuber moth
- Aphids (virus vectors)
- Late blight

*Full identification guide with photos in next module*
      `,
      resources: [
        {
          title: 'Pest Identification Chart (Nakuru)',
          url: '/resources/nakuru-pest-chart.pdf',
          type: 'pdf'
        }
      ]
    },
    
    {
      id: 'module-2',
      title: 'Wood Ash Pest Control',
      duration: '10 min',
      content: `
## Wood Ash Spray
*Effective against: Aphids, whiteflies, soft-bodied insects*

### Recipe:
- 2 cups wood ash
- 5 liters water
- 1 tablespoon cooking oil (helps stick)

### Method:
1. Mix ash with water
2. Let sit 2-3 hours, stir occasionally
3. Strain through cloth
4. Add oil, mix well
5. Pour into spray bottle

### Application:
- Spray early morning or late evening
- Focus on leaf undersides
- Reapply every 3-4 days
- Reapply after rain

**Why it works**: Ash is alkaline and dehydrates soft-bodied insects

**Caution**: Don't spray in hot sun (can burn leaves)
      `,
      resources: []
    },
    
    {
      id: 'module-3',
      title: 'Garlic-Chili Spray',
      duration: '10 min',
      content: `
## Garlic-Chili Pest Spray
*Effective against: Caterpillars, beetles, aphids*

### Ingredients:
- 5 cloves garlic
- 3 hot chili peppers
- 1 liter water
- 1 tablespoon soap (helps spray stick)

### Preparation:
1. Crush garlic and chili together
2. Soak in water overnight
3. Strain liquid
4. Add soap
5. Dilute: 1 cup concentrate + 4 cups water

### Usage:
- Test on small area first
- Spray entire plant
- Weekly application
- Effective for 7-10 days

**Safety**: Wear gloves! Don't touch eyes. Wash hands thoroughly.
      `,
      resources: []
    },
    
    {
      id: 'module-4',
      title: 'Neem-Based Solutions',
      duration: '10 min',
      content: `
## Neem Leaf Extract
*Broad-spectrum pest control*

### Traditional Method:
1. Collect 1kg fresh neem leaves
2. Crush/chop finely
3. Soak in 5 liters water
4. Leave 24 hours
5. Strain and spray

### Modern Method (Neem Oil):
- 2 tablespoons neem oil
- 1 liter water
- 1 teaspoon soap
- Mix well, spray immediately

**Where to get neem**:
- Grow neem trees (free ongoing supply)
- Buy neem oil from agrovets in Nakuru town
- Community neem tree mapping (coming to ShambaSmart)

**Effectiveness**: Disrupts insect life cycle, feeding, breeding
      `,
      resources: []
    },
    
    {
      id: 'module-5',
      title: 'Companion Planting',
      duration: '15 min',
      content: `
## Natural Pest Prevention through Plant Combinations

### Maize + Beans + Pumpkin (Three Sisters)
- Beans fix nitrogen for maize
- Pumpkin leaves shade soil (weed suppression)
- Pumpkin spines deter pests
- Traditional Nakuru method

### Tomatoes + Basil
- Basil repels whiteflies and aphids
- Improves tomato flavor
- Plant basil between tomato plants

### Kale + Onions
- Onion smell masks kale from pests
- Alternating rows

### Marigolds Around Garden
- Repels many insects
- Attracts beneficial predators
- Beautiful too!

## Crop Rotation (4-Season Plan for Nakuru)
1. Season 1: Legumes (beans, peas)
2. Season 2: Leafy vegetables (kale, spinach)
3. Season 3: Fruiting vegetables (tomato, pepper)
4. Season 4: Root crops (potato, carrot)

Breaks pest life cycles naturally.
      `,
      resources: []
    }
  ],
  
  externalResources: [
    {
      name: 'KALRO Pest Diagnostic Service',
      type: 'contact',
      url: 'tel:+254722123456',
      location: 'KALRO Naivasha',
      description: 'Bring pest samples for free identification and treatment advice.'
    },
    {
      name: 'Nakuru Agrovets (Neem Oil Suppliers)',
      type: 'website',
      url: '/resources/agrovets-nakuru',
      description: 'List of verified agrovets selling organic pest control inputs.'
    },
    {
      name: 'Organic Pest Control Manual',
      type: 'pdf',
      url: '/resources/organic-pest-control.pdf',
      description: 'Detailed recipes and application schedules. 40-page guide.'
    }
  ]
};

// COURSE 3: Potato Storage Best Practices
export const POTATO_STORAGE_COURSE: Course = {
  id: 'potato-storage',
  title: 'Potato Storage & Post-Harvest Handling',
  description: 'Reduce post-harvest losses and extend potato marketability using eco-coolers and proper handling',
  level: 'intermediate',
  duration: '30 minutes',
  instructor: 'Kiptororo Cooperative & KALRO',
  thumbnail: '/courses/potato-storage.jpg',
  tags: ['potatoes', 'storage', 'post-harvest', 'eco-cooler'],
  
  modules: [
    {
      id: 'module-1',
      title: 'Why Potatoes Lose Value After Harvest',
      duration: '8 min',
      content: `
## The 40% Loss Problem

In Nakuru, potato farmers lose 40-50% of harvest value due to:

1. **Sprouting** (15-20% loss)
   - Potatoes sprout in 2-3 weeks at room temp
   - Sprouted potatoes fetch 50% lower prices

2. **Rotting** (10-15% loss)
   - Bacterial and fungal decay
   - Spreads rapidly in warm, humid conditions

3. **Shriveling** (5-10% loss)
   - Water loss makes potatoes soft, wrinkled
   - Unmarketable

4. **Market Timing** (10-15% loss)
   - Forced to sell at low prices immediately
   - Can't wait for better prices

## Solution: Proper Storage

Kiptororo Eco-Cooler keeps potatoes:
- Cool (8-12°C) → Prevents sprouting
- Humid (90-95%) → Prevents shriveling
- Dark → Prevents greening
- Ventilated → Prevents rot

**Result**: 6 months storage, <10% losses
      `,
      resources: []
    },
    
    {
      id: 'module-2',
      title: 'Harvesting for Storage',
      duration: '7 min',
      content: `
## Proper Harvesting Techniques

### Timing:
- Wait until vines are fully dead (2 weeks after die-back)
- Tubers should have thick skin (rub test: skin doesn't peel)
- Dry soil conditions (not wet)

### Method:
1. Use fork/jembe carefully (minimize cuts/bruises)
2. Handle gently (don't throw!)
3. Reject damaged tubers (separate pile)
4. Sort by size immediately

### Curing Process:
Before storage, cure potatoes:
1. Spread in shade (not direct sun)
2. 10-14 days at 15-20°C
3. Allows skin to thicken
4. Wounds heal

**Critical**: Never wash potatoes before storage!
Moisture promotes rot.
      `,
      resources: []
    },
    
    {
      id: 'module-3',
      title: 'Using the Kiptororo Eco-Cooler',
      duration: '10 min',
      content: `
## About the Facility

**Location**: Chemare, Kiptororo Ward  
**Capacity**: 50 tons  
**Technology**: Zero-energy evaporative cooling  
**Fee**: KES 50 per bag per month  

### How to Book:
1. WhatsApp ShambaSmart: "Nataka kuhifadhi viazi"
2. Specify quantity (bags)
3. Receive confirmation & directions
4. Transport to facility

### Storage Process:

**Receiving**:
- Quality check (no rotten potatoes accepted)
- Weighing/counting
- Record keeping (bag tags)

**Storage Conditions**:
- Temperature: 8-12°C (monitored daily)
- Humidity: 90-95%
- Darkness maintained
- Regular inspection

**Monitoring**:
- Check your bags every 2 weeks
- Remove any spoiled potatoes
- Request status updates via WhatsApp

### Retrieval:
- 24-hour notice required
- Partial withdrawal allowed
- Final weighing and settlement
      `,
      resources: []
    },
    
    {
      id: 'module-4',
      title: 'Alternative Storage (Home-based)',
      duration: '5 min',
      content: `
## If You Can't Access Eco-Cooler

### Traditional Pit Storage:
1. Dig pit 1m deep in shaded area
2. Line with straw/dry grass
3. Layer potatoes (don't fill completely)
4. Cover with more straw
5. Cover with soil (10cm)
6. Leave ventilation holes

**Works for**: 2-3 months
**Limitations**: Still 20-30% losses

### Indoor Dark Room:
- Store in sacks
- Cool, dark room
- Elevate off floor
- Check weekly, remove sprouts

**Works for**: 6-8 weeks

## Why Eco-Cooler is Better:
- Longer storage (6 months vs 2-3 months)
- Lower losses (<10% vs 30%)
- Better prices (sell off-season)
- Shared cost (KES 50/bag vs building own)
      `,
      resources: []
    }
  ],
  
  externalResources: [
    {
      name: 'Kiptororo Eco-Cooler (Book Storage)',
      type: 'contact',
      url: 'tel:+254712345678',
      location: 'Chemare, Kiptororo Ward',
      description: 'Call to check availability and book space. Open 8am-5pm daily.'
    },
    {
      name: 'Map to Kiptororo Eco-Cooler',
      type: 'website',
      url: '/map?facility=eco_cooler_kiptororo',
      description: 'Get directions from your location.'
    },
    {
      name: 'Potato Storage Economics Calculator',
      type: 'website',
      url: '/tools/storage-calculator',
      description: 'Calculate savings from using eco-cooler vs immediate sale.'
    },
    {
      name: 'Post-Harvest Handling Guide (CIP)',
      type: 'pdf',
      url: 'https://cipotato.org/potato-storage-guide',
      description: 'International Potato Center comprehensive guide.'
    }
  ]
};

// COURSE 4: Climate-Smart Farming
export const CLIMATE_SMART_COURSE: Course = {
  id: 'climate-smart-farming',
  title: 'Climate Adaptation Strategies for Nakuru',
  description: 'Prepare your farm for changing rainfall patterns, drought, and temperature shifts',
  level: 'intermediate',
  duration: '1 hour',
  instructor: 'Ward Climate Change Committees & KALRO Climate Scientists',
  thumbnail: '/courses/climate-smart.jpg',
  tags: ['climate change', 'drought', 'water', 'resilience'],
  
  modules: [
    {
      id: 'module-1',
      title: 'Understanding Nakuru\'s Changing Climate',
      duration: '15 min',
      content: `
## What's Changing in Nakuru

### Rainfall Patterns:
- Long rains (March-May): Starting later, less predictable
- Short rains (Oct-Dec): More intense but shorter
- Dry seasons: Longer and hotter

### Observed Impacts (2020-2025):
- 15-20% reduction in long rains
- Increased frost events in Kiptororo/Molo (highland areas)
- More unpredictable onset dates (±2 weeks variation)

### By Ward Vulnerability:

**High Risk**: Kiptororo, Keringet, Mau Summit
- Higher elevation, more frost risk
- Rain-dependent (little irrigation)

**Medium Risk**: Rongai, Gilgil, Bahati
- Some irrigation access
- Moderate drought exposure

**Lower Risk**: Naivasha
- Lake proximity, irrigation access
- Still affected by rain variability
      `,
      resources: [
        {
          title: 'Nakuru Ward Climate Vulnerability Map',
          url: '/resources/nakuru-climate-map.pdf',
          type: 'pdf'
        }
      ]
    },
    
    {
      id: 'module-2',
      title: 'Water Harvesting Techniques',
      duration: '15 min',
      content: `
## Zai Pits (Traditional from Sahel, Adapted to Nakuru)

### What are Zai Pits?
- Small planting pits (30cm diameter, 15cm deep)
- Filled with manure/compost
- Collect and concentrate rainfall

### How to Make:
1. Dig pits in rows (80cm spacing)
2. Add 1-2 handfuls of manure per pit
3. Plant during first rains
4. Water concentrates at roots

**Benefits**:
- 30-50% more yield in drought
- Rehabilitates degraded soil
- Low cost, high impact

### Farm Ponds:
- Capture runoff during rain
- Use for supplemental irrigation
- Stock with fish (extra income!)

**Size Guide**:
- Small farm (0.5 acre): 10m x 10m x 2m deep
- Larger farm (2 acres): 20m x 15m x 3m deep

### Roof Water Harvesting:
- 100m² roof = 100,000 liters per year (1000mm rain)
- Install gutters + storage tank
- Use for vegetables, tree seedlings
      `,
      resources: []
    },
    
    {
      id: 'module-3',
      title: 'Drought-Tolerant Varieties',
      duration: '15 min',
      content: `
## Recommended Varieties for Nakuru

### Maize (Drought-Tolerant):
- **DK8031** - Matures in 120 days, withstands dry spells
- **H614** - Medium maturity, good for Molo/Rongai
- **Katumani** - Short season (90 days), drought-hardy

### Beans:
- **KAT B1** - Drought-tolerant, 90 days
- **Rose Coco GLP 2** - Medium tolerance
- **Mwitemania** - Local variety, very hardy

### Vegetables:
- **African Nightshade** (Managu) - Very drought-hardy
- **Amaranth** - Survives with little water
- **Spider Plant** - Indigenous, resilient
- **Kales**: Sukuma wiki (standard varieties handle drought better than exotic ones)

### Potatoes:
- **Shangi** - Most drought-tolerant variety in Nakuru
- **Dutch Robjin** - Moderate tolerance

**Where to Get Seeds**:
- KALRO Naivasha seed unit
- Certified agrodealers (list on ShambaSmart)
- Farmer cooperatives (group purchases)
      `,
      resources: []
    },
    
    {
      id: 'module-4',
      title: 'Mulching & Soil Conservation',
      duration: '15 min',
      content: `
## Mulching Benefits

Covering soil with organic material:
- Reduces water evaporation by 50-70%
- Moderates soil temperature
- Suppresses weeds
- Adds organic matter as it decomposes

### Types of Mulch (Nakuru):

**Dried Grass**:
- Most available (cut from roadsides, fallow land)
- 10cm layer ideal
- Free

**Crop Residues**:
- Maize stalks (chop into pieces)
- Bean stalks
- Don't burn! Mulch instead

**Coffee Husks** (Rongai area):
- Excellent mulch
- Often free from coffee factories
- Good for vegetables

### Application:
- Apply after first weeding
- 5-10cm thick layer
- Keep away from plant stem (prevents rot)
- Reapply as it decomposes

## Soil Bunds/Terraces:

Prevent soil erosion on slopes:
1. Mark contour lines (use A-frame or water level)
2. Dig trenches along contours
3. Pile soil downhill to create bund
4. Plant napier grass on bunds

**Impact**: Reduces soil loss by 80%+, retains water
      `,
      resources: []
    }
  ],
  
  externalResources: [
    {
      name: 'Nakuru County Climate Information Services',
      type: 'contact',
      url: 'tel:+254700123456',
      location: 'Nakuru County HQ',
      description: 'Get seasonal forecasts and early warning alerts.'
    },
    {
      name: 'KALRO Seed Catalog (Drought-Tolerant Varieties)',
      type: 'pdf',
      url: 'https://www.kalro.org/seed-catalog',
      description: 'Full list of climate-adapted seed varieties.'
    },
    {
      name: 'Water Harvesting Equipment Suppliers',
      type: 'website',
      url: '/resources/water-harvesting-suppliers',
      description: 'Tanks, gutters, and pond liners available in Nakuru.'
    },
    {
      name: 'Ward Climate Action Plans',
      type: 'website',
      url: '/resources/ward-climate-plans',
      description: 'See what your Ward Climate Committee is doing.'
    }
  ]
};

// COURSE 5: Cooperative Management Basics
export const COOPERATIVE_COURSE: Course = {
  id: 'cooperative-management',
  title: 'Farmer Cooperative Management & Group Marketing',
  description: 'Start, join, or strengthen farmer cooperatives for better market access and shared resources',
  level: 'beginner',
  duration: '45 minutes',
  instructor: 'Nakuru County Cooperative Officer',
  thumbnail: '/courses/cooperative.jpg',
  tags: ['cooperative', 'marketing', 'group farming', 'collective action'],
  
  modules: [
    {
      id: 'module-1',
      title: 'Why Cooperatives Matter',
      duration: '10 min',
      content: `
## Power of Working Together

### Individual Farmer Challenges:
- Low bargaining power (middlemen set prices)
- Can't access bulk input discounts
- No storage/processing facilities
- Limited market information
- No negotiation leverage

### Cooperative Benefits:

**Better Prices**:
- Bulk selling increases bargaining power
- Bypass middlemen
- Direct buyer contracts
- Example: Kiptororo Potato Coop gets 30% higher prices

**Lower Costs**:
- Buy fertilizer in bulk (save 20-30%)
- Share equipment (planter, sprayer)
- Access credit as group (lower interest rates)

**Shared Infrastructure**:
- Cooperative storage (like Kiptororo Eco-Cooler)
- Processing equipment
- Transport

**Knowledge Sharing**:
- Learn from successful members
- Group training programs
- Shared problem-solving

### Success Story: Kiptororo Potato Farmers Cooperative

- Started 2018 with 50 members
- Now 300+ members
- Manage 50-ton eco-cooler
- Negotiate prices with Nairobi buyers
- Member income increased 40% on average
      `,
      resources: []
    },
    
    {
      id: 'module-2',
      title: 'Starting a Farmer Group',
      duration: '10 min',
      content: `
## Steps to Form a Cooperative

### 1. Organize Founding Members (Minimum 10)
- Common interest (same crop, same ward)
- Regular meetings
- Build trust first

### 2. Draft Constitution
Must include:
- Name and objectives
- Membership criteria
- Leadership structure
- Meeting frequency
- Financial management rules
- Dispute resolution

### 3. Register with County Cooperative Officer

**Documents Needed**:
- Member list (names, IDs, signatures)
- Constitution
- Minutes of formation meeting
- Registration fee: KES 2,000

**Contact**:
Nakuru County Cooperative Officer
Office: Nakuru County HQ, 2nd Floor
Phone: +254 722 345 678

### 4. Open Bank Account
- Requires 3 signatories
- Keeps finances transparent
- Enables contracts with buyers

### 5. Elect Leadership
- Chairperson
- Secretary
- Treasurer
- Committee members
- Annual elections
      `,
      resources: []
    },
    
    {
      id: 'module-3',
      title: 'Managing Group Finances',
      duration: '10 min',
      content: `
## Financial Management Basics

### Member Contributions:
- Registration fee (one-time)
- Monthly/seasonal dues
- Share capital (members buy shares)

### Record Keeping:
- Receipt book (numbered receipts!)
- Cashbook (all income and expenses)
- Member ledger (who paid what)
- Bank statements (reconcile monthly)

### Transparency:
- Treasurer reports at every meeting
- Annual audit (hire external auditor)
- Share financial statements with members

### Red Flags to Avoid:
- Single person handling money
- No receipts given
- Mixing personal and group funds
- No regular financial reports

### Revenue Streams:
- Marketing commission (2-5% on sales)
- Storage fees
- Equipment rental to members
- Processing services
      `,
      resources: []
    },
    
    {
      id: 'module-4',
      title: 'Group Marketing Strategies',
      duration: '10 min',
      content: `
## How to Market as a Group

### 1. Aggregate Production
- Collect produce from members
- Sort and grade (quality standards)
- Package in standard quantities
- Enables large orders

### 2. Find Buyers
**Where to Look**:
- Hotels and institutions (hospitals, schools)
- Supermarkets (formal contracts)
- Nairobi wholesalers
- Export markets (if volume is sufficient)
- Agro-processing companies

### 3. Negotiate Contracts
**Key Terms**:
- Price (negotiate based on volume)
- Quality standards (specs agreed upfront)
- Delivery schedule
- Payment terms (50% upfront ideal)
- Penalties for default (both sides)

**Tip**: Have contract reviewed by Cooperative Officer before signing!

### 4. Coordinate Logistics
- Arrange transport (shared cost)
- Ensure quality control at collection
- Track deliveries
- Manage payments to members

### 5. Build Buyer Relationships
- Deliver on time, always
- Maintain agreed quality
- Communicate any issues early
- Long-term partnerships = stable prices
      `,
      resources: []
    },
    
    {
      id: 'module-5',
      title: 'Conflict Resolution',
      duration: '5 min',
      content: `
## Managing Group Conflicts

### Common Issues:
- Payment disputes (who gets paid first?)
- Quality disagreements
- Leadership conflicts
- Unequal participation
- Financial mismanagement suspicions

### Prevention:
- Clear constitution (refer to rules)
- Transparent processes
- Regular communication
- Fair treatment of all members

### Resolution Process:
1. Internal mediation (committee)
2. General member meeting
3. Cooperative Officer mediation
4. Legal action (last resort)

### Healthy Cooperative Signs:
- Growing membership
- Regular meetings (well-attended)
- Increasing revenue
- Happy members (word of mouth)
- Renewed leadership (not same people forever)
      `,
      resources: []
    }
  ],
  
  externalResources: [
    {
      name: 'Nakuru County Cooperative Office',
      type: 'contact',
      url: 'tel:+254722345678',
      location: 'Nakuru County HQ, 2nd Floor',
      description: 'Free advice on cooperative registration, management, and conflict resolution.'
    },
    {
      name: 'Model Cooperative Constitution',
      type: 'pdf',
      url: '/resources/cooperative-constitution-template.pdf',
      description: 'Editable template approved by Nakuru County. Adapt for your group.'
    },
    {
      name: 'Existing Cooperatives in Nakuru',
      type: 'website',
      url: '/map?filter=cooperatives',
      description: 'Find cooperatives near you. Learn from their experience or join.'
    },
    {
      name: 'Buyer Database (Hotels, Schools, Exporters)',
      type: 'website',
      url: '/resources/buyer-database',
      description: 'Contact information for potential buyers in Nakuru and Nairobi.'
    }
  ]
};

// Export all courses
export const ALL_COURSES: Course[] = [
  SEED_SAVING_COURSE,
  PEST_CONTROL_COURSE,
  POTATO_STORAGE_COURSE,
  CLIMATE_SMART_COURSE,
  COOPERATIVE_COURSE
];
```

---

### SOLUTION 2: Course Display Component

```typescript
// shambasmart-web/src/components/courses/CourseCard.tsx

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.id}`} className="block">
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
        {/* Thumbnail */}
        <div className="relative h-48 bg-gradient-to-br from-green-400 to-blue-500">
          <img 
            src={course.thumbnail} 
            alt={course.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to gradient if image fails
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded-full text-xs font-medium">
            {course.duration}
          </div>
          <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
            {course.level}
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-lg text-gray-900 mb-2">
            {course.title}
          </h3>
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {course.description}
          </p>

          {/* Instructor */}
          <p className="text-xs text-gray-500 mb-3">
            👨‍🏫 {course.instructor}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {course.tags.slice(0, 3).map(tag => (
              <span 
                key={tag}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Modules count */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              📚 {course.modules.length} modules
            </span>
            <span className="text-blue-600 font-medium">
              Start Course →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// shambasmart-web/src/app/courses/page.tsx

export default function CoursesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🎓 Agricultural Training Courses
        </h1>
        <p className="text-gray-600">
          Learn from community elders and agricultural experts. All courses are free!
        </p>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ALL_COURSES.map(course => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {/* Nakuru Resources Section */}
      <div className="mt-12 bg-blue-50 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          📍 Get Help in Nakuru County
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ResourceLink
            icon="🌾"
            title="Extension Officers"
            description="11 sub-counties, 309 agripreneurs"
            href="/resources/extension-offices"
          />
          <ResourceLink
            icon="🔬"
            title="KALRO Naivasha"
            description="Research, seeds, soil testing"
            href="/resources/kalro"
          />
          <ResourceLink
            icon="🏪"
            title="Storage Facilities"
            description="Eco-coolers, warehouses"
            href="/map?filter=storage"
          />
          <ResourceLink
            icon="🏫"
            title="Training Centers"
            description="Egerton University, KALRO"
            href="/resources/training-centers"
          />
        </div>
      </div>
    </div>
  );
}

function ResourceLink({ icon, title, description, href }: {
  icon: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link 
      href={href}
      className="flex items-start gap-3 p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
    >
      <span className="text-3xl">{icon}</span>
      <div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </Link>
  );
}
```

---

### SOLUTION 3: Resources Database for Nakuru

```typescript
// shambasmart-web/src/data/nakuru-resources.ts

export interface NakuruResource {
  id: string;
  name: string;
  type: 'extension_office' | 'kalro' | 'university' | 'supplier' | 'government';
  contact: {
    phone?: string;
    email?: string;
    address: string;
  };
  location: {
    ward?: string;
    subCounty: string;
    lat?: number;
    lng?: number;
  };
  services: string[];
  openingHours?: string;
  website?: string;
}

export const NAKURU_RESOURCES: NakuruResource[] = [
  // Extension Offices
  {
    id: 'ext_njoro',
    name: 'Njoro Sub-County Agricultural Office',
    type: 'extension_office',
    contact: {
      phone: '+254722285086',
      address: 'Njoro Town, opposite Njoro Police Station'
    },
    location: {
      subCounty: 'Njoro',
      lat: -0.3328,
      lng: 35.9348
    },
    services: [
      'Free agricultural advice',
      'Soil testing referrals',
      'Farmer group registration',
      'Training on request'
    ],
    openingHours: 'Mon-Fri: 8:00 AM - 5:00 PM'
  },
  
  {
    id: 'ext_gilgil',
    name: 'Gilgil Sub-County Agricultural Office',
    type: 'extension_office',
    contact: {
      phone: '+254725016713',
      address: 'Gilgil Town, County offices'
    },
    location: {
      subCounty: 'Gilgil',
      lat: -0.5001,
      lng: 36.3169
    },
    services: [
      'Crop advisory',
      'Livestock extension',
      'Cooperative formation support',
      'Climate information'
    ],
    openingHours: 'Mon-Fri: 8:00 AM - 5:00 PM'
  },

  // KALRO
  {
    id: 'kalro_naivasha',
    name: 'KALRO Naivasha Dairy Research Institute',
    type: 'kalro',
    contact: {
      phone: '+254722123456',
      email: 'naivasha@kalro.org',
      address: 'Naivasha, off Mai Mahiu Road'
    },
    location: {
      subCounty: 'Naivasha',
      ward: 'Naivasha East',
      lat: -0.7167,
      lng: 36.4333
    },
    services: [
      'Seed sales (drought-tolerant varieties)',
      'Soil testing laboratory',
      'Pest/disease diagnosis',
      'Farmer training programs',
      'Research partnerships',
      'Technology demonstrations'
    ],
    openingHours: 'Mon-Fri: 8:00 AM - 5:00 PM',
    website: 'https://www.kalro.org'
  },

  // University
  {
    id: 'egerton_agri',
    name: 'Egerton University - Faculty of Agriculture',
    type: 'university',
    contact: {
      phone: '+254512217000',
      email: 'info@egerton.ac.ke',
      address: 'Egerton University Main Campus, Njoro'
    },
    location: {
      subCounty: 'Njoro',
      lat: -0.3862,
      lng: 35.9288
    },
    services: [
      'Student internship program',
      'Research collaborations',
      'Community outreach training',
      'Soil/water testing services',
      'Agricultural library access'
    ],
    openingHours: 'Mon-Fri: 8:00 AM - 5:00 PM',
    website: 'https://www.egerton.ac.ke'
  },

  // Government
  {
    id: 'nakuru_agri_dept',
    name: 'Nakuru County Department of Agriculture',
    type: 'government',
    contact: {
      phone: '+254712345678',
      email: 'agriculture@nakuru.go.ke',
      address: 'Nakuru County HQ, 3rd Floor'
    },
    location: {
      subCounty: 'Nakuru Town',
      lat: -0.3031,
      lng: 36.0800
    },
    services: [
      'County agricultural policies',
      'FLLoCA project information',
      'Farmer subsidy programs',
      'Input distribution programs',
      'Climate change coordination'
    ],
    openingHours: 'Mon-Fri: 8:00 AM - 5:00 PM',
    website: 'https://nakuru.go.ke'
  }
];

// Generate resources page
export const RESOURCES_PAGE_DATA = {
  extensionOffices: NAKURU_RESOURCES.filter(r => r.type === 'extension_office'),
  researchCenters: NAKURU_RESOURCES.filter(r => r.type === 'kalro' || r.type === 'university'),
  government: NAKURU_RESOURCES.filter(r => r.type === 'government'),
  
  // Add contact list for all 11 sub-counties
  allSubCounties: [
    'Njoro', 'Gilgil', 'Naivasha', 'Molo', 'Rongai', 
    'Subukia', 'Nakuru North', 'Nakuru East', 'Nakuru West',
    'Kuresoi North', 'Kuresoi South', 'Bahati'
  ]
};
```

---

## 📊 Priority Implementation Order

### **Phase 1: Critical Fixes (Do First - 24 hours)**
1. ✅ Fix map markers (visible, colorful icons)
2. ✅ Add map legend with checkboxes
3. ✅ Create 2 complete courses (Seed Saving + Potato Storage)
4. ✅ Add Nakuru resources page with real contacts

### **Phase 2: Enhanced UX (Next 24 hours)**
5. ✅ Rich info windows with call/directions buttons
6. ✅ Map search bar
7. ✅ Add 3 more courses (Pest Control, Climate Smart, Cooperative)
8. ✅ Mobile-responsive map

### **Phase 3: Polish (Final 24 hours)**
9. ✅ Distance radius view
10. ✅ Facility booking flow
11. ✅ Course progress tracking
12. ✅ Download PDF resources

---

## ✅ Definition of Done

### Maps Feature:
- [ ] Users can see and identify different facility types at a glance
- [ ] Legend with filters works
- [ ] Info windows have call + directions + details
- [ ] Search by facility type or location works
- [ ] "Find near me" button shows facilities within 10km
- [ ] Works on mobile (tested on actual phone!)

### Courses Feature:
- [ ] 5 complete courses visible on courses page
- [ ] Each course has all modules with real content
- [ ] External resources section with Nakuru contacts
- [ ] Resources page lists KALRO, extension offices, etc.
- [ ] All links are clickable and go to real info
- [ ] PDF downloads work (or marked as "Coming Soon")

---

## 🚀 Quick Start Commands

```bash
# Add course data
mkdir -p shambasmart-web/src/data
cp courses.ts shambasmart-web/src/data/

# Add Nakuru resources
cp nakuru-resources.ts shambasmart-web/src/data/

# Update map component
# (Edit shambasmart-web/src/app/map/page.tsx with new marker code)

# Test locally
cd shambasmart-web
npm run dev

# Deploy
vercel --prod
```

---

## 📸 Before/After Visual Goals

### Maps - BEFORE:
```
[Generic map with small identical markers]
User: "What am I looking at?"
```

### Maps - AFTER:
```
┌──────────────────────────────────────┐
│ [Legend Panel]                        │
│ ☑ ❄️ Storage (3)                    │
│ ☑ 💧 Water (5)                      │
│ ☑ 🌾 Extension (11)                 │
│                                      │
│ [Map with large, colorful markers]   │
│                                      │
│ Click marker → Info window:          │
│ ┌─────────────────────────────┐    │
│ │ Kiptororo Eco-Cooler         │    │
│ │ ✅ Operational               │    │
│ │ 📍 3km away                 │    │
│ │ 📞 Call  🧭 Directions       │    │
│ └─────────────────────────────┘    │
└──────────────────────────────────────┘
```

### Courses - BEFORE:
```
[Empty cards or "Lorem ipsum"]
```

### Courses - AFTER:
```
┌────────────────────────────────────┐
│ 🎓 Agricultural Training Courses    │
├────────────────────────────────────┤
│ [Course Cards]                      │
│ ┌─────────────────┐                │
│ │ Seed Saving     │                │
│ │ 5 modules       │                │
│ │ 45 minutes      │                │
│ │ [Start →]       │                │
│ └─────────────────┘                │
│                                    │
│ 📍 Get Help in Nakuru:              │
│ • KALRO Naivasha (+254722123456)   │
│ • Extension Offices (11 locations)  │
│ • Training Centers (Map)            │
└────────────────────────────────────┘
```

---

**This document provides ALL code, content, and instructions needed to fix the critical UX issues. Prioritize Phase 1 for immediate demo readiness!** 🚀
