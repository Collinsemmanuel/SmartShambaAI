/**
 * Seed script to load agricultural courses into Supabase
 * Run with: npx ts-node scripts/seed-courses.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

// Supabase client
const supabaseUrl = process.env.PROJECT_URL!;
const supabaseKey = process.env.SERVICE_ROLE_SECRET!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Load course data
const coursesPath = path.join(__dirname, '../data/courses/courses.json');
const courseData = JSON.parse(fs.readFileSync(coursesPath, 'utf-8'));

interface Course {
  id: string;
  title: string;
  title_sw: string;
  description: string;
  description_sw: string;
  category: string;
  difficulty: string;
  duration_hours: number;
  image_url: string;
  is_free: boolean;
  modules: Module[];
  external_resources: ExternalResource[];
  institution_link: InstitutionLink;
}

interface Module {
  id: string;
  title: string;
  title_sw: string;
  order: number;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  content_type: string;
  content_url: string | null;
  duration_minutes: number;
  order: number;
}

interface ExternalResource {
  title: string;
  url: string;
  type: string;
}

interface InstitutionLink {
  name: string;
  course: string;
  contact: string;
}

async function seedCourses() {
  console.log('🌱 Starting course seed...\n');

  for (const course of courseData.courses as Course[]) {
    console.log(`📚 Seeding course: ${course.title}`);

    try {
      // 1. Insert the course
      const { data: courseRecord, error: courseError } = await supabase
        .from('courses')
        .upsert({
          slug: course.id,
          title_en: course.title,
          title_sw: course.title_sw,
          description_en: course.description,
          description_sw: course.description_sw,
          thumbnail_url: course.image_url,
          level: course.difficulty,
          estimated_hours: course.duration_hours,
          status: 'published',
          tags: [course.category],
          available_on_web: true,
          available_on_telegram: true,
          available_on_whatsapp: true,
        }, {
          onConflict: 'slug'
        })
        .select()
        .single();

      if (courseError) {
        console.error(`  ❌ Error inserting course: ${courseError.message}`);
        continue;
      }

      const courseId = courseRecord.id;
      console.log(`  ✅ Course inserted with ID: ${courseId}`);

      // 2. Insert modules
      for (const module of course.modules) {
        const { data: moduleRecord, error: moduleError } = await supabase
          .from('modules')
          .upsert({
            course_id: courseId,
            order_index: module.order,
            title_en: module.title,
            title_sw: module.title_sw,
            description_en: `Module ${module.order}: ${module.title}`,
            description_sw: `Somo ${module.order}: ${module.title_sw}`,
          }, {
            onConflict: 'course_id,order_index'
          })
          .select()
          .single();

        if (moduleError) {
          console.error(`    ❌ Error inserting module: ${moduleError.message}`);
          continue;
        }

        const moduleId = moduleRecord.id;
        console.log(`    📖 Module: ${module.title}`);

        // 3. Insert lessons
        for (const lesson of module.lessons) {
          const contentType = lesson.content_type === 'pdf' ? 'text' : lesson.content_type;

          const { error: lessonError } = await supabase
            .from('lessons')
            .upsert({
              module_id: moduleId,
              order_index: lesson.order,
              title_en: lesson.title,
              title_sw: lesson.title,
              content_type: contentType,
              video_url: lesson.content_type === 'video' ? lesson.content_url : null,
              content_en: lesson.content_type === 'text' || lesson.content_type === 'pdf'
                ? `External resource: ${lesson.content_url || 'Content to be added'}`
                : null,
              estimated_minutes: lesson.duration_minutes,
              whatsapp_content_en: `📚 ${lesson.title}\n\n${lesson.content_url ? '🔗 ' + lesson.content_url : 'More details coming soon!'}`,
            }, {
              onConflict: 'module_id,order_index'
            });

          if (lessonError) {
            console.error(`      ❌ Error inserting lesson: ${lessonError.message}`);
            continue;
          }

          console.log(`      📝 Lesson: ${lesson.title}`);
        }
      }

      console.log('');
    } catch (err) {
      console.error(`  ❌ Unexpected error: ${err}`);
    }
  }

  console.log('\n✅ Course seeding complete!');
}

async function seedInstitutions() {
  console.log('\n🏫 Seeding Nakuru institutions...\n');

  // Create a reference table for institutions (we'll store as knowledge base)
  const institutions = courseData.institutions;

  for (const inst of institutions) {
    console.log(`  🏛️ ${inst.name}`);

    // Store as knowledge base entry
    const { error } = await supabase
      .from('knowledge_base')
      .upsert({
        knowledge_type: 'crop_guide', // Using existing enum
        title_en: inst.name,
        title_sw: inst.name,
        content_en: JSON.stringify({
          location: inst.location,
          type: inst.type,
          website: inst.website || null,
          contact: inst.contact,
          courses: inst.courses || inst.services,
          intake_months: inst.intake_months || null
        }),
        content_sw: JSON.stringify({
          location: inst.location,
          type: inst.type,
          website: inst.website || null,
          contact: inst.contact,
          courses: inst.courses || inst.services,
          intake_months: inst.intake_months || null
        }),
        tags: ['institution', 'nakuru', inst.type],
        validation_status: 'validated',
        source: 'ShambaSmart Research',
        source_url: inst.website || null,
      }, {
        onConflict: 'title_en'
      });

    if (error) {
      console.error(`    ❌ Error: ${error.message}`);
    } else {
      console.log(`    ✅ Added`);
    }
  }
}

async function seedYouTubeChannels() {
  console.log('\n📺 Seeding YouTube channels...\n');

  const channels = courseData.youtube_channels;

  for (const channel of channels) {
    console.log(`  🎬 ${channel.name}`);

    const { error } = await supabase
      .from('knowledge_base')
      .upsert({
        knowledge_type: 'crop_guide',
        title_en: `YouTube: ${channel.name}`,
        title_sw: `YouTube: ${channel.name}`,
        content_en: JSON.stringify({
          url: channel.url,
          description: channel.description,
          language: channel.language,
          topics: channel.topics
        }),
        tags: ['youtube', 'video', 'learning', ...channel.topics.map((t: string) => t.toLowerCase())],
        validation_status: 'validated',
        source: 'YouTube',
        source_url: channel.url,
      }, {
        onConflict: 'title_en'
      });

    if (error) {
      console.error(`    ❌ Error: ${error.message}`);
    } else {
      console.log(`    ✅ Added`);
    }
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('🌾 SHAMBASMART COURSE SEEDER');
  console.log('='.repeat(60));
  console.log(`\nSUPABASE URL: ${supabaseUrl}`);
  console.log(`COURSES FILE: ${coursesPath}\n`);

  // Verify connection
  const { data, error } = await supabase.from('courses').select('count').limit(1);
  if (error) {
    console.error('❌ Failed to connect to Supabase:', error.message);
    process.exit(1);
  }
  console.log('✅ Connected to Supabase\n');

  await seedCourses();
  await seedInstitutions();
  await seedYouTubeChannels();

  console.log('\n' + '='.repeat(60));
  console.log('🎉 ALL DONE!');
  console.log('='.repeat(60));
}

main().catch(console.error);
