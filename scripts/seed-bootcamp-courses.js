/**
 * Seed script to load Nakuru bootcamp courses with full content into Supabase
 * These are highlighted/featured courses with original content (not just links)
 * Run with: node scripts/seed-bootcamp-courses.js
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Supabase client
const supabaseUrl = process.env.PROJECT_URL;
const supabaseKey = process.env.SERVICE_ROLE_SECRET;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing PROJECT_URL or SERVICE_ROLE_SECRET in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Load bootcamp course data
const bootcampPath = path.join(__dirname, '../data/courses/bootcamp-courses.json');
const bootcampData = JSON.parse(fs.readFileSync(bootcampPath, 'utf-8'));

async function seedBootcampCourses() {
  console.log('Starting Nakuru Bootcamp Course Seed...\n');

  for (const course of bootcampData.bootcamp_courses) {
    console.log(`Seeding: ${course.title}`);

    try {
      // 1. Insert the course
      const tags = [
        course.category,
        'bootcamp',
        'featured',
        'nakuru',
        ...(course.target_crops || []),
        ...(course.target_subcounties || []).map(s => s.toLowerCase())
      ];

      const { data: courseRecord, error: courseError } = await supabase
        .from('courses')
        .upsert({
          slug: course.id,
          title_en: course.title,
          title_sw: course.title_sw,
          description_en: course.description,
          description_sw: course.description_sw || course.description,
          thumbnail_url: `/images/courses/${course.id}.jpg`,
          level: course.difficulty,
          estimated_hours: course.duration_hours,
          status: 'published',
          tags: tags,
          target_crops: course.target_crops || [],
          available_on_web: true,
          available_on_telegram: true,
          available_on_whatsapp: true,
        }, {
          onConflict: 'slug'
        })
        .select()
        .single();

      if (courseError) {
        console.error(`  Error inserting course: ${courseError.message}`);
        continue;
      }

      const courseId = courseRecord.id;
      console.log(`  Course ID: ${courseId}`);

      // 2. Insert modules
      for (const module of course.modules) {
        const { data: moduleRecord, error: moduleError } = await supabase
          .from('modules')
          .upsert({
            course_id: courseId,
            order_index: module.order,
            title_en: module.title,
            title_sw: module.title_sw || module.title,
            description_en: `Module ${module.order}: ${module.title}`,
            description_sw: module.title_sw ? `Somo ${module.order}: ${module.title_sw}` : null,
          }, {
            onConflict: 'course_id,order_index'
          })
          .select()
          .single();

        if (moduleError) {
          console.error(`    Error inserting module: ${moduleError.message}`);
          continue;
        }

        const moduleId = moduleRecord.id;
        console.log(`    Module: ${module.title}`);

        // 3. Insert lessons with full content
        for (const lesson of module.lessons) {
          const contentType = lesson.content_type === 'pdf' ? 'text' : lesson.content_type;

          // Format sources as citation
          let contentWithSources = lesson.content_en || '';
          if (lesson.sources && lesson.sources.length > 0) {
            contentWithSources += '\n\n---\n\n## Sources\n\n';
            for (const source of lesson.sources) {
              contentWithSources += `- [${source.title}](${source.url}) _(${source.type})_\n`;
            }
          }

          const { error: lessonError } = await supabase
            .from('lessons')
            .upsert({
              module_id: moduleId,
              order_index: lesson.order,
              title_en: lesson.title,
              title_sw: lesson.title_sw || lesson.title,
              content_type: contentType,
              content_en: contentWithSources,
              content_sw: lesson.content_sw || null,
              video_url: lesson.content_type === 'video' ? lesson.video_url : null,
              estimated_minutes: lesson.duration_minutes,
              whatsapp_content_en: lesson.whatsapp_content_en || null,
              whatsapp_content_sw: lesson.whatsapp_content_sw || null,
            }, {
              onConflict: 'module_id,order_index'
            });

          if (lessonError) {
            console.error(`      Error inserting lesson: ${lessonError.message}`);
            continue;
          }

          console.log(`      Lesson: ${lesson.title}`);
        }
      }

      // 4. Insert quiz if exists
      if (course.quiz) {
        // First get the last lesson of the course to attach quiz
        const { data: lessons } = await supabase
          .from('lessons')
          .select('id, module_id')
          .eq('module_id', (await supabase
            .from('modules')
            .select('id')
            .eq('course_id', courseId)
            .order('order_index', { ascending: false })
            .limit(1)
            .single()).data?.id)
          .order('order_index', { ascending: false })
          .limit(1);

        if (lessons && lessons.length > 0) {
          const lastLessonId = lessons[0].id;

          const { data: quizRecord, error: quizError } = await supabase
            .from('quizzes')
            .upsert({
              lesson_id: lastLessonId,
              passing_score: course.quiz.passing_score,
              max_attempts: 3
            }, {
              onConflict: 'lesson_id'
            })
            .select()
            .single();

          if (!quizError && quizRecord) {
            // Insert quiz questions
            for (let i = 0; i < course.quiz.questions.length; i++) {
              const q = course.quiz.questions[i];
              await supabase
                .from('quiz_questions')
                .upsert({
                  quiz_id: quizRecord.id,
                  order_index: i + 1,
                  question_en: q.question,
                  question_sw: q.question,
                  options: q.options,
                  correct_answer_index: q.correct_answer,
                  explanation_en: q.explanation,
                  explanation_sw: q.explanation
                }, {
                  onConflict: 'quiz_id,order_index'
                });
            }
            console.log(`    Quiz: ${course.quiz.questions.length} questions`);
          }
        }
      }

      console.log('');
    } catch (err) {
      console.error(`  Unexpected error: ${err}`);
    }
  }

  console.log('\nBootcamp course seeding complete!');
}

async function main() {
  console.log('='.repeat(60));
  console.log('SHAMBASMART NAKURU BOOTCAMP COURSE SEEDER');
  console.log('='.repeat(60));
  console.log(`\nSUPABASE URL: ${supabaseUrl}`);
  console.log(`BOOTCAMP FILE: ${bootcampPath}\n`);

  // Verify connection
  const { error } = await supabase.from('courses').select('count').limit(1);
  if (error) {
    console.error('Failed to connect to Supabase:', error.message);
    process.exit(1);
  }
  console.log('Connected to Supabase\n');

  await seedBootcampCourses();

  console.log('\n' + '='.repeat(60));
  console.log('ALL DONE!');
  console.log('='.repeat(60));
}

main().catch(console.error);
