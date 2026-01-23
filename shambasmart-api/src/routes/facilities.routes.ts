import { Router } from 'express';
import { facilitiesService } from '../services/facilities.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { FacilityType, FacilityStatus } from '../types/facilities.types';

const router = Router();

// =====================
// SPECIFIC ROUTES FIRST (before :id parameter routes)
// =====================

// ----- STATS -----

/**
 * @route GET /api/facilities/stats
 * @desc Get facility statistics for dashboard/landing page
 * @access Public
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await facilitiesService.getStats();
    res.json({ success: true, data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- WARDS -----

/**
 * @route GET /api/facilities/wards
 * @desc Get all wards
 * @access Public
 */
router.get('/wards', async (req, res) => {
  try {
    const wards = await facilitiesService.getWards();
    res.json({ success: true, count: wards.length, data: wards });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/wards/:name
 * @desc Get ward by name
 * @access Public
 */
router.get('/wards/:name', async (req, res) => {
  try {
    const ward = await facilitiesService.getWardByName(req.params.name);
    if (!ward) {
      return res.status(404).json({ success: false, error: 'Ward not found' });
    }
    res.json({ success: true, data: ward });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- FLOCCA PROJECTS -----

/**
 * @route GET /api/facilities/flocca
 * @desc Get FLLoCA projects
 * @access Public
 */
router.get('/flocca', async (req, res) => {
  try {
    const { ward, sector, status } = req.query;
    const projects = await facilitiesService.getFloccaProjects({
      ward: ward as string,
      sector: sector as string,
      status: status as string
    });
    res.json({ success: true, count: projects.length, data: projects });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/flocca/:id
 * @desc Get FLLoCA project by ID
 * @access Public
 */
router.get('/flocca/:id', async (req, res) => {
  try {
    const project = await facilitiesService.getFloccaProjectById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    res.json({ success: true, data: project });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- EXTENSION OFFICERS -----

/**
 * @route GET /api/facilities/extension
 * @desc Get extension officers
 * @access Public
 */
router.get('/extension', async (req, res) => {
  try {
    const { sub_county } = req.query;
    const officers = await facilitiesService.getExtensionOfficers(sub_county as string);
    res.json({ success: true, count: officers.length, data: officers });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/extension/nearest
 * @desc Find nearest extension officer for a ward
 * @access Public
 */
router.get('/extension/nearest', async (req, res) => {
  try {
    const { ward } = req.query;
    if (!ward) {
      return res.status(400).json({ success: false, error: 'Ward is required' });
    }
    const officer = await facilitiesService.findNearestExtensionOfficer(ward as string);
    res.json({ success: true, data: officer });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- COOPERATIVES -----

/**
 * @route GET /api/facilities/cooperatives
 * @desc Get all cooperatives
 * @access Public
 */
router.get('/cooperatives', async (req, res) => {
  try {
    const { ward, commodity, flocca_partner } = req.query;
    const cooperatives = await facilitiesService.getCooperatives({
      ward: ward as string,
      commodity: commodity as string,
      flocca_partner: flocca_partner === 'true'
    });
    res.json({ success: true, count: cooperatives.length, data: cooperatives });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/cooperatives/me
 * @desc Get user's cooperative memberships
 * @access Protected
 */
router.get('/cooperatives/me', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const memberships = await facilitiesService.getUserCooperatives(userId);
    res.json({ success: true, count: memberships.length, data: memberships });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/cooperatives/:id
 * @desc Get cooperative by ID
 * @access Public
 */
router.get('/cooperatives/:id', async (req, res) => {
  try {
    const cooperative = await facilitiesService.getCooperativeById(req.params.id);
    if (!cooperative) {
      return res.status(404).json({ success: false, error: 'Cooperative not found' });
    }
    res.json({ success: true, data: cooperative });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route POST /api/facilities/cooperatives/:id/join
 * @desc Join a cooperative
 * @access Protected
 */
router.post('/cooperatives/:id/join', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const cooperativeId = req.params.id;
    const { role } = req.body;
    await facilitiesService.joinCooperative(userId, cooperativeId, role);
    res.json({ success: true, message: 'Successfully joined cooperative' });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// ----- BOOKINGS -----

/**
 * @route GET /api/facilities/bookings/me
 * @desc Get current user's bookings
 * @access Protected
 */
router.get('/bookings/me', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const bookings = await facilitiesService.getUserBookings(userId);
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- STORAGE SEARCH -----

/**
 * @route GET /api/facilities/storage/search
 * @desc Find storage facilities for a commodity
 * @access Public
 */
router.get('/storage/search', async (req, res) => {
  try {
    const { commodity, lat, lng, quantity } = req.query;

    if (!commodity || !lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Commodity, lat, and lng are required'
      });
    }

    const facilities = await facilitiesService.findStorageForCommodity(
      commodity as string,
      parseFloat(lat as string),
      parseFloat(lng as string),
      quantity ? parseFloat(quantity as string) : undefined
    );

    res.json({
      success: true,
      count: facilities.length,
      data: facilities.map(f => ({
        id: f.id,
        code: f.code,
        name: f.name,
        type: f.type,
        ward: f.ward,
        distance_km: f.distance_km,
        available_capacity: (f.capacity_value || 0) - (f.current_utilization || 0),
        capacity_unit: f.capacity_unit,
        contact_phone: f.contact_phone,
        pricing_info: f.pricing_info,
        is_free: f.is_free
      }))
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----- NEARBY FACILITIES -----

/**
 * @route GET /api/facilities/nearby
 * @desc Find facilities near a location
 * @access Public
 */
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius, type } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'Latitude (lat) and longitude (lng) are required'
      });
    }

    const facilities = await facilitiesService.findNearbyFacilities({
      latitude: parseFloat(lat as string),
      longitude: parseFloat(lng as string),
      radius_km: radius ? parseFloat(radius as string) : 10,
      type: type as FacilityType
    });

    res.json({
      success: true,
      count: facilities.length,
      data: facilities
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// =====================
// MAIN FACILITIES ROUTES
// =====================

/**
 * @route GET /api/facilities
 * @desc Get all facilities with optional filters
 * @access Public
 */
router.get('/', async (req, res) => {
  try {
    const { type, status, ward, sub_county } = req.query;

    const facilities = await facilitiesService.getFacilities({
      type: type as FacilityType,
      status: status as FacilityStatus,
      ward: ward as string,
      sub_county: sub_county as string
    });

    res.json({
      success: true,
      count: facilities.length,
      data: facilities
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/:id
 * @desc Get facility by ID
 * @access Public
 */
router.get('/:id', async (req, res) => {
  try {
    const facility = await facilitiesService.getFacilityById(req.params.id);

    if (!facility) {
      return res.status(404).json({ success: false, error: 'Facility not found' });
    }

    // Get services for this facility
    const services = await facilitiesService.getFacilityServices(facility.id);

    res.json({
      success: true,
      data: { ...facility, services }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/:id/availability
 * @desc Get facility availability
 * @access Public
 */
router.get('/:id/availability', async (req, res) => {
  try {
    const availability = await facilitiesService.getFacilityAvailability(req.params.id);

    if (!availability) {
      return res.status(404).json({ success: false, error: 'Facility not found' });
    }

    res.json({ success: true, data: availability });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route GET /api/facilities/:id/services
 * @desc Get facility services
 * @access Public
 */
router.get('/:id/services', async (req, res) => {
  try {
    const services = await facilitiesService.getFacilityServices(req.params.id);
    res.json({ success: true, count: services.length, data: services });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route POST /api/facilities/:id/book
 * @desc Create a booking for a facility
 * @access Protected
 */
router.post('/:id/book', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const facilityId = req.params.id;

    const booking = await facilitiesService.createBooking(userId, {
      facility_id: facilityId,
      ...req.body
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
