import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken, authorizeRole } from '../middleware/auth.js';

const router = Router();

// Get all school years
router.get('/', authenticateToken, async (req, res) => {
  const years = await prisma.schoolYear.findMany({ orderBy: { id: 'desc' } });
  res.json(years);
});

// Get a single school year by ID
router.get('/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  try {
    const year = await prisma.schoolYear.findUnique({ where: { id } });
    if (!year) return res.status(404).json({ error: 'Not found' });
    res.json(year);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Create a new school year
router.post('/', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  try {
    const created = await prisma.schoolYear.create({ data: req.body });
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Promote students to next year
// POST /api/years/promote
router.post('/promote', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const { fromYearId, toYearId } = req.body;

  if (!fromYearId || !toYearId) {
    return res.status(400).json({ error: 'fromYearId and toYearId are required' });
  }

  try {
    // Get all classes from old year
    const oldClasses = await prisma.class.findMany({
      where: { year_id: fromYearId },
      include: {
        students: {
          include: { student: true }
        }
      }
    });

    const results = {
      newClasses: [],
      promotedStudents: 0,
      graduatedStudents: 0
    };

    for (const oldClass of oldClasses) {
      const newGrade = oldClass.grade + 1;

      // If grade 9, graduate students
      if (oldClass.grade === 9) {
        for (const cs of oldClass.students) {
          await prisma.$transaction([
            // Remove from class
            prisma.classStudent.delete({ where: { id: cs.id } }),
            // Update status to GRADUATED
            prisma.student.update({
              where: { id: cs.student_id },
              data: { status: 'GRADUATED' }
            })
          ]);
          results.graduatedStudents++;
        }
      } else {
        // Update class name: replace old grade number with new grade number
        // Example: "6A1" -> "7A1", "8B2" -> "9B2"
        const newClassName = oldClass.name.replace(
          new RegExp(`^${oldClass.grade}`), 
          newGrade.toString()
        );

        // Create new class for next year
        const newClass = await prisma.class.create({
          data: {
            name: newClassName,
            grade: newGrade,
            year_id: toYearId,
            homeroom_teacher_id: oldClass.homeroom_teacher_id
          }
        });

        results.newClasses.push(newClass);

        // Move students to new class
        for (const cs of oldClass.students) {
          // Only promote students with STUDYING status
          const student = await prisma.student.findUnique({
            where: { id: cs.student_id }
          });

          if (student && student.status === 'STUDYING') {
            await prisma.$transaction([
              // Remove from old class
              prisma.classStudent.delete({ where: { id: cs.id } }),
              // Add to new class
              prisma.classStudent.create({
                data: {
                  class_id: newClass.id,
                  student_id: cs.student_id,
                  join_date: new Date()
                }
              })
            ]);
            results.promotedStudents++;
          }
        }
      }
    }

    res.json({
      success: true,
      message: `Đã lên lớp thành công: ${results.promotedStudents} học sinh, ${results.graduatedStudents} học sinh tốt nghiệp`,
      results
    });
  } catch (error) {
    console.error('Error promoting students:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a school year
router.put('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  try {
    const updated = await prisma.schoolYear.update({ 
      where: { id }, 
      data: req.body 
    });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Delete a school year with rollback option
router.delete('/:id', authenticateToken, authorizeRole('ADMIN'), async (req, res) => {
  const id = Number(req.params.id);
  const { rollback } = req.query; // ?rollback=true
  
  try {
    // Check if there are classes using this year
    const classes = await prisma.class.findMany({ 
      where: { year_id: id },
      include: {
        students: {
          include: { student: true }
        }
      }
    });
    
    if (classes.length > 0) {
      if (rollback === 'true') {
        // Rollback: Move students back to previous year
        const results = {
          movedStudents: 0,
          restoredFromGraduated: 0,
          deletedClasses: 0
        };

        for (const currentClass of classes) {
          const previousGrade = currentClass.grade - 1;
          
          // Skip if it's grade 6 (no previous grade)
          if (previousGrade < 6) {
            // Just delete the class and remove students
            for (const cs of currentClass.students) {
              await prisma.classStudent.delete({ where: { id: cs.id } });
            }
            await prisma.class.delete({ where: { id: currentClass.id } });
            results.deletedClasses++;
            continue;
          }

          // Find the corresponding class in previous year
          // Try to match by name pattern (e.g., "7A1" -> "6A1")
          const previousClassName = currentClass.name.replace(
            new RegExp(`^${currentClass.grade}`),
            previousGrade.toString()
          );

          // Find all years to get the previous one
          const allYears = await prisma.schoolYear.findMany({
            orderBy: { start_date: 'desc' }
          });
          const currentYearIndex = allYears.findIndex(y => y.id === id);
          const previousYear = allYears[currentYearIndex + 1]; // Next in desc order = previous year

          if (previousYear) {
            // Find or create the previous class
            let previousClass = await prisma.class.findFirst({
              where: {
                name: previousClassName,
                grade: previousGrade,
                year_id: previousYear.id
              }
            });

            if (!previousClass) {
              // Create the previous class if it doesn't exist
              previousClass = await prisma.class.create({
                data: {
                  name: previousClassName,
                  grade: previousGrade,
                  year_id: previousYear.id,
                  homeroom_teacher_id: currentClass.homeroom_teacher_id
                }
              });
            }

            // Move students back
            for (const cs of currentClass.students) {
              await prisma.$transaction([
                // Remove from current class
                prisma.classStudent.delete({ where: { id: cs.id } }),
                // Add back to previous class
                prisma.classStudent.create({
                  data: {
                    class_id: previousClass.id,
                    student_id: cs.student_id,
                    join_date: new Date()
                  }
                }),
                // If student was graduated, restore to STUDYING
                prisma.student.update({
                  where: { id: cs.student_id },
                  data: { status: 'STUDYING' }
                })
              ]);
              results.movedStudents++;
            }
          }

          // Delete the current class
          await prisma.class.delete({ where: { id: currentClass.id } });
          results.deletedClasses++;
        }

        // Restore graduated students who were in grade 9
        const allYears = await prisma.schoolYear.findMany({
          orderBy: { start_date: 'desc' }
        });
        const currentYearIndex = allYears.findIndex(y => y.id === id);
        const previousYear = allYears[currentYearIndex + 1];

        if (previousYear) {
          // Find all grade 9 classes from the previous year
          const grade9Classes = await prisma.class.findMany({
            where: {
              grade: 9,
              year_id: previousYear.id
            }
          });

          // Find all graduated students
          const graduatedStudents = await prisma.student.findMany({
            where: { status: 'GRADUATED' }
          });

          if (graduatedStudents.length > 0) {
            // If no grade 9 classes exist, create a default one
            let defaultGrade9Class = grade9Classes[0];
            
            if (!defaultGrade9Class) {
              defaultGrade9Class = await prisma.class.create({
                data: {
                  name: '9A1',
                  grade: 9,
                  year_id: previousYear.id
                }
              });
            }

            // Distribute students evenly across grade 9 classes
            const classesArray = grade9Classes.length > 0 ? grade9Classes : [defaultGrade9Class];
            let classIndex = 0;

            for (const student of graduatedStudents) {
              const targetClass = classesArray[classIndex % classesArray.length];
              
              await prisma.$transaction([
                // Update status back to STUDYING
                prisma.student.update({
                  where: { id: student.id },
                  data: { status: 'STUDYING' }
                }),
                // Add back to grade 9 class
                prisma.classStudent.create({
                  data: {
                    class_id: targetClass.id,
                    student_id: student.id,
                    join_date: new Date()
                  }
                })
              ]);
              
              results.restoredFromGraduated++;
              classIndex++;
            }
          }
        }

        // Delete the year
        await prisma.schoolYear.delete({ where: { id } });

        res.json({ 
          ok: true, 
          rollback: true,
          message: `Đã hoàn tác thành công: ${results.movedStudents} học sinh quay lại lớp cũ, ${results.restoredFromGraduated} học sinh khôi phục từ tốt nghiệp`,
          results 
        });
      } else {
        return res.status(400).json({ 
          error: `Không thể xóa. Có ${classes.length} lớp đang sử dụng năm học này.`,
          canRollback: true
        });
      }
    } else {
      // No classes, safe to delete
      await prisma.schoolYear.delete({ where: { id } });
      res.json({ ok: true });
    }
  } catch (e) {
    console.error('Error deleting year:', e);
    res.status(400).json({ error: e.message });
  }
});

export default router;

