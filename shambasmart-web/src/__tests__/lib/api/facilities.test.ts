import { describe, it, expect, vi, beforeEach } from 'vitest';
import { facilitiesApi, FACILITY_TYPE_LABELS, NAKURU_CENTER, NAKURU_BOUNDS } from '@/lib/api/facilities';

// Mock the API client
vi.mock('@/lib/api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import { api } from '@/lib/api/client';

const mockApi = api as {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  patch: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

describe('facilitiesApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getStats', () => {
    it('should call GET /facilities/stats', async () => {
      const mockResponse = {
        success: true,
        data: {
          total: 25,
          by_type: { eco_cooler: 5, aggregation_center: 10 },
          by_sub_county: { Nakuru: 15 },
          with_capacity: 20,
          average_rating: 4.5,
        },
      };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await facilitiesApi.getStats();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/stats');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('getFacilities', () => {
    it('should call GET /facilities without params', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilities();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities');
    });

    it('should call GET /facilities with type filter', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilities({ type: 'eco_cooler' });

      expect(mockApi.get).toHaveBeenCalledWith('/facilities?type=eco_cooler');
    });

    it('should call GET /facilities with multiple filters', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilities({
        type: 'eco_cooler',
        status: 'operational',
        ward: 'Molo',
        sub_county: 'Molo',
      });

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities?type=eco_cooler&status=operational&ward=Molo&sub_county=Molo'
      );
    });
  });

  describe('getFacilityById', () => {
    it('should call GET /facilities/:id', async () => {
      const mockResponse = {
        success: true,
        data: { id: 'facility-123', name: 'Test Facility' },
      };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilityById('facility-123');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/facility-123');
    });
  });

  describe('getFacilityAvailability', () => {
    it('should call GET /facilities/:id/availability', async () => {
      const mockResponse = {
        success: true,
        data: { facility_id: 'facility-123', available_capacity: 100 },
      };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilityAvailability('facility-123');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/facility-123/availability');
    });
  });

  describe('getFacilityServices', () => {
    it('should call GET /facilities/:id/services', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFacilityServices('facility-123');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/facility-123/services');
    });
  });

  describe('getNearbyFacilities', () => {
    it('should call GET /facilities/nearby with lat/lng', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getNearbyFacilities(-0.3031, 36.08);

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/nearby?lat=-0.3031&lng=36.08');
    });

    it('should call GET /facilities/nearby with radius and type', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getNearbyFacilities(-0.3031, 36.08, 10, 'eco_cooler');

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/nearby?lat=-0.3031&lng=36.08&radius=10&type=eco_cooler'
      );
    });
  });

  describe('searchStorage', () => {
    it('should call GET /facilities/storage/search with commodity and location', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.searchStorage('maize', -0.3031, 36.08);

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/storage/search?commodity=maize&lat=-0.3031&lng=36.08'
      );
    });

    it('should include quantity when provided', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.searchStorage('maize', -0.3031, 36.08, 500);

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/storage/search?commodity=maize&lat=-0.3031&lng=36.08&quantity=500'
      );
    });
  });

  describe('getWards', () => {
    it('should call GET /facilities/wards', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getWards();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/wards');
    });
  });

  describe('getWardByName', () => {
    it('should call GET /facilities/wards/:name with URL encoding', async () => {
      const mockResponse = { success: true, data: { name: 'Test Ward' } };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getWardByName('Test Ward');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/wards/Test%20Ward');
    });
  });

  describe('getExtensionOfficers', () => {
    it('should call GET /facilities/extension without sub_county', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getExtensionOfficers();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/extension');
    });

    it('should call GET /facilities/extension with sub_county', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getExtensionOfficers('Nakuru East');

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/extension?sub_county=Nakuru%20East'
      );
    });
  });

  describe('getNearestExtensionOfficer', () => {
    it('should call GET /facilities/extension/nearest with ward', async () => {
      const mockResponse = { success: true, data: { first_name: 'John' } };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getNearestExtensionOfficer('Molo');

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/extension/nearest?ward=Molo'
      );
    });
  });

  describe('getCooperatives', () => {
    it('should call GET /facilities/cooperatives without params', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getCooperatives();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/cooperatives');
    });

    it('should call GET /facilities/cooperatives with filters', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getCooperatives({
        ward: 'Molo',
        commodity: 'dairy',
        flocca_partner: true,
        limit: 10,
      });

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/cooperatives?ward=Molo&commodity=dairy&flocca_partner=true&limit=10'
      );
    });
  });

  describe('getCooperativeById', () => {
    it('should call GET /facilities/cooperatives/:id', async () => {
      const mockResponse = { success: true, data: { id: 'coop-123' } };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getCooperativeById('coop-123');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/cooperatives/coop-123');
    });
  });

  describe('joinCooperative', () => {
    it('should call POST /facilities/cooperatives/:id/join with role and token', async () => {
      const mockResponse = { success: true, data: undefined };
      mockApi.post.mockResolvedValue(mockResponse);

      await facilitiesApi.joinCooperative('coop-123', 'member', 'auth-token');

      expect(mockApi.post).toHaveBeenCalledWith(
        '/facilities/cooperatives/coop-123/join',
        { role: 'member' },
        'auth-token'
      );
    });
  });

  describe('getUserCooperatives', () => {
    it('should call GET /facilities/cooperatives/me with token', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getUserCooperatives('auth-token');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/cooperatives/me', 'auth-token');
    });
  });

  describe('getFloccaProjects', () => {
    it('should call GET /facilities/flocca without params', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFloccaProjects();

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/flocca');
    });

    it('should call GET /facilities/flocca with filters', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFloccaProjects({
        ward: 'Molo',
        sector: 'Agriculture',
        status: 'active',
      });

      expect(mockApi.get).toHaveBeenCalledWith(
        '/facilities/flocca?ward=Molo&sector=Agriculture&status=active'
      );
    });
  });

  describe('getFloccaProjectById', () => {
    it('should call GET /facilities/flocca/:id', async () => {
      const mockResponse = { success: true, data: { id: 'project-123' } };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getFloccaProjectById('project-123');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/flocca/project-123');
    });
  });

  describe('createBooking', () => {
    it('should call POST /facilities/:id/book with data and token', async () => {
      const mockResponse = {
        success: true,
        data: { id: 'booking-123', booking_reference: 'REF-001' },
      };
      mockApi.post.mockResolvedValue(mockResponse);

      const bookingData = {
        facility_id: 'facility-123',
        purpose: 'Storage',
        start_date: '2025-01-25',
      };

      await facilitiesApi.createBooking(bookingData, 'auth-token');

      expect(mockApi.post).toHaveBeenCalledWith(
        '/facilities/facility-123/book',
        bookingData,
        'auth-token'
      );
    });
  });

  describe('getUserBookings', () => {
    it('should call GET /facilities/bookings/me with token', async () => {
      const mockResponse = { success: true, data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      await facilitiesApi.getUserBookings('auth-token');

      expect(mockApi.get).toHaveBeenCalledWith('/facilities/bookings/me', 'auth-token');
    });
  });
});

describe('FACILITY_TYPE_LABELS', () => {
  it('should have labels for all facility types', () => {
    const expectedTypes = [
      'eco_cooler',
      'aggregation_center',
      'water_project',
      'processing_plant',
      'seed_bank',
      'input_store',
      'market_shed',
      'training_center',
      'veterinary_clinic',
      'agrovet',
      'extension_office',
      'research_station',
    ];

    expectedTypes.forEach((type) => {
      expect(FACILITY_TYPE_LABELS).toHaveProperty(type);
      expect(FACILITY_TYPE_LABELS[type as keyof typeof FACILITY_TYPE_LABELS]).toHaveProperty('en');
      expect(FACILITY_TYPE_LABELS[type as keyof typeof FACILITY_TYPE_LABELS]).toHaveProperty('sw');
      expect(FACILITY_TYPE_LABELS[type as keyof typeof FACILITY_TYPE_LABELS]).toHaveProperty('icon');
      expect(FACILITY_TYPE_LABELS[type as keyof typeof FACILITY_TYPE_LABELS]).toHaveProperty('color');
    });
  });

  it('should have valid English and Swahili labels', () => {
    expect(FACILITY_TYPE_LABELS.eco_cooler.en).toBe('Cold Storage');
    expect(FACILITY_TYPE_LABELS.eco_cooler.sw).toBe('Uhifadhi Baridi');
  });
});

describe('NAKURU_CENTER', () => {
  it('should have valid coordinates for Nakuru', () => {
    expect(NAKURU_CENTER).toEqual({ lat: -0.3031, lng: 36.08 });
  });
});

describe('NAKURU_BOUNDS', () => {
  it('should have valid bounds for Nakuru county', () => {
    expect(NAKURU_BOUNDS).toEqual({
      north: 0.5,
      south: -1.0,
      east: 36.5,
      west: 35.2,
    });
  });

  it('should have north greater than south', () => {
    expect(NAKURU_BOUNDS.north).toBeGreaterThan(NAKURU_BOUNDS.south);
  });

  it('should have east greater than west', () => {
    expect(NAKURU_BOUNDS.east).toBeGreaterThan(NAKURU_BOUNDS.west);
  });
});
