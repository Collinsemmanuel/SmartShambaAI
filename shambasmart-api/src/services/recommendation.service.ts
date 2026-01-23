import { supabase } from '../config/supabase';

/**
 * Course Recommendation Service
 * Matches Nakuru County farmers to the most relevant courses based on:
 * - Primary crops
 * - Location (sub-county specific)
 * - Farming experience
 * - Completed courses
 * - Current season
 */

interface UserProfile {
  id: string;
  primary_crops?: string[];
  sub_county?: string;
  ward?: string;
  farming_experience_years?: number;
  farm_size_acres?: number;
}

interface CourseScore {
  course_id: string;
  slug: string;
  title: string;
  score: number;
  reasons: string[];
}

// Nakuru sub-county to recommended farming focus mapping
const LOCATION_MAPPING: Record<string, string[]> = {
  'Molo': ['maize_highland', 'potato', 'dairy', 'wheat'],
  'Njoro': ['maize_highland', 'wheat', 'dairy', 'barley'],
  'Naivasha': ['horticulture', 'floriculture', 'dairy', 'fish'],
  'Nakuru Town': ['poultry', 'dairy', 'vegetables', 'urban_farming'],
  'Nakuru Town East': ['poultry', 'dairy', 'vegetables'],
  'Nakuru Town West': ['poultry', 'dairy', 'vegetables'],
  'Gilgil': ['livestock', 'drought_crops', 'poultry'],
  'Subukia': ['maize', 'vegetables', 'dairy'],
  'Bahati': ['maize', 'dairy', 'poultry', 'vegetables'],
  'Rongai': ['maize', 'livestock', 'dairy'],
  'Kuresoi North': ['potato', 'dairy', 'maize_highland', 'tea'],
  'Kuresoi South': ['potato', 'dairy', 'maize_highland']
};

// Crop to relevant course tags mapping
const CROP_TO_TAGS: Record<string, string[]> = {
  'maize': ['maize', 'cereals', 'crop_production'],
  'corn': ['maize', 'cereals', 'crop_production'],
  'potato': ['potato', 'tubers', 'crop_production'],
  'irish_potato': ['potato', 'tubers', 'crop_production'],
  'wheat': ['wheat', 'cereals', 'crop_production'],
  'vegetables': ['vegetables', 'horticulture', 'crop_production'],
  'tomato': ['vegetables', 'horticulture', 'tomato'],
  'cabbage': ['vegetables', 'horticulture'],
  'onion': ['vegetables', 'horticulture'],
  'dairy': ['dairy', 'livestock'],
  'cattle': ['dairy', 'livestock', 'beef'],
  'poultry': ['poultry', 'livestock'],
  'chicken': ['poultry', 'livestock'],
  'goats': ['goats', 'livestock', 'small_ruminants'],
  'sheep': ['sheep', 'livestock', 'small_ruminants'],
  'beans': ['beans', 'legumes', 'crop_production'],
  'peas': ['peas', 'legumes', 'crop_production'],
  'flowers': ['floriculture', 'horticulture', 'export'],
  'tea': ['tea', 'cash_crops'],
  'coffee': ['coffee', 'cash_crops']
};

// Experience level mapping
const EXPERIENCE_TO_LEVEL: Record<string, string> = {
  'beginner': 'beginner',
  'intermediate': 'intermediate',
  'advanced': 'advanced'
};

// Algorithm weights
const WEIGHTS = {
  PRIMARY_CROPS: 0.35,
  LOCATION: 0.25,
  EXPERIENCE: 0.20,
  COMPLETED_COURSES: 0.15,
  SEASON: 0.05
};

export class RecommendationService {

  /**
   * Get personalized course recommendations for a user
   */
  static async getRecommendations(userId: string, limit: number = 5): Promise<{
    data: CourseScore[] | null;
    error: any;
  }> {
    try {
      // 1. Get user profile
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('id, primary_crops, sub_county, ward, farming_experience_years, farm_size_acres')
        .eq('id', userId)
        .single();

      if (userError || !user) {
        return { data: null, error: userError || { message: 'User not found' } };
      }

      // 2. Get user's completed courses
      const { data: completedEnrollments } = await supabase
        .from('enrollments')
        .select('course_id')
        .eq('user_id', userId)
        .eq('status', 'completed');

      const completedCourseIds = completedEnrollments?.map(e => e.course_id) || [];

      // 3. Get all published courses
      const { data: courses, error: coursesError } = await supabase
        .from('courses')
        .select('id, slug, title_en, title_sw, level, tags, target_crops, estimated_hours')
        .eq('status', 'published');

      if (coursesError || !courses) {
        return { data: null, error: coursesError };
      }

      // 4. Score each course
      const scoredCourses: CourseScore[] = courses
        .filter(course => !completedCourseIds.includes(course.id)) // Exclude completed
        .map(course => this.scoreCoursesForUser(course, user as UserProfile))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      return { data: scoredCourses, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  /**
   * Score a single course for a user
   */
  private static scoreCoursesForUser(course: any, user: UserProfile): CourseScore {
    let score = 0;
    const reasons: string[] = [];

    // 1. Primary Crops Match (35%)
    const cropScore = this.calculateCropScore(course, user);
    score += cropScore.score * WEIGHTS.PRIMARY_CROPS;
    if (cropScore.reasons.length > 0) {
      reasons.push(...cropScore.reasons);
    }

    // 2. Location Match (25%)
    const locationScore = this.calculateLocationScore(course, user);
    score += locationScore.score * WEIGHTS.LOCATION;
    if (locationScore.reasons.length > 0) {
      reasons.push(...locationScore.reasons);
    }

    // 3. Experience Level Match (20%)
    const experienceScore = this.calculateExperienceScore(course, user);
    score += experienceScore.score * WEIGHTS.EXPERIENCE;
    if (experienceScore.reasons.length > 0) {
      reasons.push(...experienceScore.reasons);
    }

    // 4. Season Relevance (5%)
    const seasonScore = this.calculateSeasonScore(course);
    score += seasonScore.score * WEIGHTS.SEASON;
    if (seasonScore.reasons.length > 0) {
      reasons.push(...seasonScore.reasons);
    }

    return {
      course_id: course.id,
      slug: course.slug,
      title: course.title_en,
      score: Math.round(score * 100) / 100,
      reasons
    };
  }

  /**
   * Calculate crop match score
   */
  private static calculateCropScore(course: any, user: UserProfile): { score: number; reasons: string[] } {
    if (!user.primary_crops || user.primary_crops.length === 0) {
      return { score: 0.5, reasons: [] }; // Neutral score if no crops specified
    }

    const courseTags = [...(course.tags || []), ...(course.target_crops || [])].map(t => t.toLowerCase());
    let matchCount = 0;
    const matchedCrops: string[] = [];

    for (const crop of user.primary_crops) {
      const cropLower = crop.toLowerCase();
      const relatedTags = CROP_TO_TAGS[cropLower] || [cropLower];

      for (const tag of relatedTags) {
        if (courseTags.includes(tag)) {
          matchCount++;
          matchedCrops.push(crop);
          break;
        }
      }
    }

    const score = matchCount > 0 ? Math.min(1, matchCount / user.primary_crops.length + 0.3) : 0;
    const reasons = matchedCrops.length > 0
      ? [`Matches your ${matchedCrops.join(', ')} farming`]
      : [];

    return { score, reasons };
  }

  /**
   * Calculate location-based score
   */
  private static calculateLocationScore(course: any, user: UserProfile): { score: number; reasons: string[] } {
    const subCounty = user.sub_county || user.ward;
    if (!subCounty) {
      return { score: 0.5, reasons: [] };
    }

    const locationFocus = LOCATION_MAPPING[subCounty] || [];
    const courseTags = [...(course.tags || []), ...(course.target_crops || [])].map(t => t.toLowerCase());

    let matchCount = 0;
    for (const focus of locationFocus) {
      if (courseTags.some(tag => tag.includes(focus) || focus.includes(tag))) {
        matchCount++;
      }
    }

    const score = matchCount > 0 ? Math.min(1, matchCount * 0.4 + 0.2) : 0.2;
    const reasons = matchCount > 0
      ? [`Popular in ${subCounty} area`]
      : [];

    return { score, reasons };
  }

  /**
   * Calculate experience level match
   */
  private static calculateExperienceScore(course: any, user: UserProfile): { score: number; reasons: string[] } {
    const years = user.farming_experience_years || 0;
    let userLevel: string;

    if (years <= 2) userLevel = 'beginner';
    else if (years <= 5) userLevel = 'intermediate';
    else userLevel = 'advanced';

    const courseLevel = course.level || 'beginner';

    // Perfect match
    if (userLevel === courseLevel) {
      return { score: 1, reasons: [`Matches your ${userLevel} level`] };
    }

    // One level off
    const levels = ['beginner', 'intermediate', 'advanced'];
    const userIdx = levels.indexOf(userLevel);
    const courseIdx = levels.indexOf(courseLevel);

    if (Math.abs(userIdx - courseIdx) === 1) {
      const isStretch = courseIdx > userIdx;
      return {
        score: 0.7,
        reasons: isStretch ? ['Stretch goal for your experience'] : ['Good foundation course']
      };
    }

    // Two levels off
    return { score: 0.3, reasons: [] };
  }

  /**
   * Calculate seasonal relevance
   */
  private static calculateSeasonScore(course: any): { score: number; reasons: string[] } {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12

    const courseTags = (course.tags || []).map((t: string) => t.toLowerCase());

    // Long rains preparation (Feb-March)
    if (month >= 2 && month <= 3) {
      if (courseTags.some((t: string) => ['maize', 'crop_production', 'planting'].includes(t))) {
        return { score: 1, reasons: ['Great time to prepare for long rains!'] };
      }
    }

    // Short rains preparation (Sept-Oct)
    if (month >= 9 && month <= 10) {
      if (courseTags.some((t: string) => ['maize', 'crop_production', 'planting'].includes(t))) {
        return { score: 1, reasons: ['Perfect timing for short rains planting'] };
      }
    }

    // Harvest time knowledge (July-Aug, Dec-Jan)
    if ([7, 8, 12, 1].includes(month)) {
      if (courseTags.some((t: string) => ['harvest', 'storage', 'marketing'].includes(t))) {
        return { score: 1, reasons: ['Harvest season knowledge'] };
      }
    }

    // Dairy is year-round relevant
    if (courseTags.includes('dairy')) {
      return { score: 0.8, reasons: ['Dairy is profitable year-round'] };
    }

    return { score: 0.5, reasons: [] };
  }

  /**
   * Get featured/bootcamp courses
   */
  static async getFeaturedCourses(): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('status', 'published')
      .or('tags.cs.{bootcamp},tags.cs.{featured}')
      .limit(6);

    return { data, error };
  }

  /**
   * Get courses by category with Nakuru relevance
   */
  static async getCoursesByCategory(category: string): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('status', 'published')
      .contains('tags', [category]);

    return { data, error };
  }

  /**
   * Get next recommended course in learning path
   */
  static async getNextInPath(userId: string, currentCourseSlug: string): Promise<{
    data: any | null;
    error: any;
  }> {
    // Define learning paths
    const LEARNING_PATHS: Record<string, string[]> = {
      'nakuru-maize-masterclass': ['integrated-pest-management', 'climate-smart-farming', 'agribusiness-basics'],
      'nakuru-dairy-bootcamp': ['fodder-production', 'dairy-value-addition', 'agribusiness-basics'],
      'nakuru-potato-farming': ['integrated-pest-management', 'seed-saving-techniques', 'agribusiness-basics'],
      'crop-production-basics': ['nakuru-maize-masterclass', 'integrated-pest-management'],
      'poultry-production': ['agribusiness-basics', 'feed-formulation']
    };

    const nextSlugs = LEARNING_PATHS[currentCourseSlug] || [];
    if (nextSlugs.length === 0) {
      return { data: null, error: null };
    }

    // Get user's completed courses
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('courses(slug)')
      .eq('user_id', userId)
      .eq('status', 'completed');

    const completedSlugs = enrollments?.map((e: any) => e.courses?.slug) || [];

    // Find first course in path that user hasn't completed
    for (const slug of nextSlugs) {
      if (!completedSlugs.includes(slug)) {
        const { data: course } = await supabase
          .from('courses')
          .select('*')
          .eq('slug', slug)
          .eq('status', 'published')
          .single();

        if (course) {
          return { data: course, error: null };
        }
      }
    }

    return { data: null, error: null };
  }
}
