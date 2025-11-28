import { Router } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Hệ số môn học (có thể tùy chỉnh)
const SUBJECT_COEFFICIENTS = {
  'Toán': 2,
  'Ngữ văn': 2,
  'Tiếng Anh': 2,
  'Vật lý': 1,
  'Hóa học': 1,
  'Sinh học': 1,
  'Lịch sử': 1,
  'Địa lý': 1,
  'GDCD': 1,
  'Tin học': 1,
  'Thể dục': 1,
  'Âm nhạc': 1,
  'Mỹ thuật': 1
};

// Tính điểm trung bình môn
function calculateSubjectAverage(scores) {
  let regularSum = 0, regularCount = 0;
  let midTerm = null, finalTerm = null;

  scores.forEach(s => {
    const score = Number(s.score);
    if (s.type === 'REGULAR') {
      regularSum += score;
      regularCount++;
    } else if (s.type === 'MID_TERM') {
      midTerm = score;
    } else if (s.type === 'FINAL_TERM') {
      finalTerm = score;
    }
  });

  if (finalTerm === null) return null; // Chưa có điểm cuối kỳ

  const regularAvg = regularCount > 0 ? regularSum / regularCount : 0;
  const midTermScore = midTerm !== null ? midTerm : regularAvg;

  // Công thức: (ĐTX + ĐGK*2 + ĐCK*3) / 6
  return (regularAvg + midTermScore * 2 + finalTerm * 3) / 6;
}

// Xếp loại học lực
function classifyAcademicPerformance(avgScore, subjectAverages) {
  const allScores = Object.values(subjectAverages);
  const totalSubjects = allScores.length;
  
  // Nếu chưa có điểm môn nào
  if (totalSubjects === 0) return 'Chưa đánh giá';
  
  // Kiểm tra có môn dưới 3.5 không
  const hasLowScore = allScores.some(s => s < 3.5);
  if (hasLowScore) return 'Yếu';
  
  // Điểm TB < 5.0
  if (avgScore < 5.0) return 'Yếu';
  
  // Xếp loại Giỏi: ĐTB ≥ 8.0
  if (avgScore >= 8.0) {
    const allAbove65 = allScores.every(s => s >= 6.5);
    const goodCount = allScores.filter(s => s >= 8.0).length;
    const goodRatio = goodCount / totalSubjects;
    
    // Tất cả môn ≥ 6.5 và ít nhất 50% môn ≥ 8.0
    if (allAbove65 && goodRatio >= 0.5) return 'Giỏi';
  }
  
  // Xếp loại Khá: ĐTB ≥ 6.5
  if (avgScore >= 6.5) {
    const allAbove50 = allScores.every(s => s >= 5.0);
    const goodCount = allScores.filter(s => s >= 6.5).length;
    const goodRatio = goodCount / totalSubjects;
    
    // Tất cả môn ≥ 5.0 và ít nhất 50% môn ≥ 6.5
    if (allAbove50 && goodRatio >= 0.5) return 'Khá';
  }
  
  // Xếp loại Trung bình: ĐTB ≥ 5.0
  if (avgScore >= 5.0) {
    const allAbove35 = allScores.every(s => s >= 3.5);
    if (allAbove35) return 'Trung bình';
  }
  
  return 'Yếu';
}

// Get báo cáo tổng kết cả năm
router.get('/class/:classId/year', authenticateToken, async (req, res) => {
  try {
    const classId = Number(req.params.classId);

    // Lấy thông tin lớp
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: { year: true, homeroom_teacher: true }
    });

    if (!classData) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Lấy danh sách học sinh
    const students = await prisma.classStudent.findMany({
      where: { class_id: classId },
      include: { student: true }
    });

    // Lấy tất cả môn học
    const subjects = await prisma.subject.findMany();

    // Lấy tất cả điểm của lớp (cả 2 học kỳ)
    const scores = await prisma.score.findMany({
      where: { class_id: classId },
      include: { subject: true }
    });

    // Tính toán cho từng học sinh
    const results = students.map(cs => {
      const student = cs.student;
      const studentScores = scores.filter(s => s.student_id === student.id);
      
      // Tính điểm từng học kỳ
      const term1Averages = {};
      const term2Averages = {};
      
      subjects.forEach(subject => {
        const term1Scores = studentScores.filter(s => s.subject_id === subject.id && s.term === 'TERM_1');
        const term2Scores = studentScores.filter(s => s.subject_id === subject.id && s.term === 'TERM_2');
        
        const avg1 = calculateSubjectAverage(term1Scores);
        const avg2 = calculateSubjectAverage(term2Scores);
        
        if (avg1 !== null) term1Averages[subject.name] = avg1;
        if (avg2 !== null) term2Averages[subject.name] = avg2;
      });

      // Tính điểm trung bình cả năm cho từng môn
      const yearAverages = {};
      subjects.forEach(subject => {
        const avg1 = term1Averages[subject.name];
        const avg2 = term2Averages[subject.name];
        
        if (avg1 !== undefined && avg2 !== undefined) {
          yearAverages[subject.name] = {
            average: Math.round(((avg1 + avg2 * 2) / 3) * 100) / 100,
            coefficient: SUBJECT_COEFFICIENTS[subject.name] || 1
          };
        } else if (avg1 !== undefined) {
          yearAverages[subject.name] = {
            average: Math.round(avg1 * 100) / 100,
            coefficient: SUBJECT_COEFFICIENTS[subject.name] || 1
          };
        } else if (avg2 !== undefined) {
          yearAverages[subject.name] = {
            average: Math.round(avg2 * 100) / 100,
            coefficient: SUBJECT_COEFFICIENTS[subject.name] || 1
          };
        }
      });

      // Tính điểm trung bình chung cả năm
      let totalWeighted = 0;
      let totalCoefficient = 0;
      Object.entries(yearAverages).forEach(([name, data]) => {
        totalWeighted += data.average * data.coefficient;
        totalCoefficient += data.coefficient;
      });

      const overallAverage = totalCoefficient > 0 
        ? Math.round((totalWeighted / totalCoefficient) * 100) / 100 
        : 0;

      // Xếp loại
      const subjectAverages = {};
      Object.entries(yearAverages).forEach(([name, data]) => {
        subjectAverages[name] = data.average;
      });
      
      const classification = classifyAcademicPerformance(overallAverage, subjectAverages);

      return {
        student_id: student.id,
        student_code: student.code,
        student_name: student.full_name,
        subjects: yearAverages,
        overall_average: overallAverage,
        classification: classification
      };
    });

    // Sắp xếp theo điểm TB giảm dần
    results.sort((a, b) => b.overall_average - a.overall_average);

    res.json({
      class: classData,
      term: 'YEAR',
      subjects: subjects.map(s => s.name),
      results: results
    });

  } catch (e) {
    console.error('Error generating year report:', e);
    res.status(500).json({ error: e.message });
  }
});

// Get báo cáo tổng kết lớp
router.get('/class/:classId/term/:term', authenticateToken, async (req, res) => {
  try {
    const classId = Number(req.params.classId);
    const term = req.params.term;

    // Lấy thông tin lớp
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: { year: true, homeroom_teacher: true }
    });

    if (!classData) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Lấy danh sách học sinh
    const students = await prisma.classStudent.findMany({
      where: { class_id: classId },
      include: { student: true }
    });

    // Lấy tất cả môn học
    const subjects = await prisma.subject.findMany();

    // Lấy tất cả điểm của lớp trong học kỳ
    const scores = await prisma.score.findMany({
      where: {
        class_id: classId,
        term: term
      },
      include: { subject: true }
    });

    // Tính toán cho từng học sinh
    const results = students.map(cs => {
      const student = cs.student;
      const studentScores = scores.filter(s => s.student_id === student.id);
      
      // Nhóm điểm theo môn
      const scoresBySubject = {};
      subjects.forEach(subject => {
        const subjectScores = studentScores.filter(s => s.subject_id === subject.id);
        if (subjectScores.length > 0) {
          const avg = calculateSubjectAverage(subjectScores);
          if (avg !== null) {
            scoresBySubject[subject.name] = {
              average: Math.round(avg * 100) / 100,
              coefficient: SUBJECT_COEFFICIENTS[subject.name] || 1
            };
          }
        }
      });

      // Tính điểm trung bình chung
      let totalWeighted = 0;
      let totalCoefficient = 0;
      Object.entries(scoresBySubject).forEach(([name, data]) => {
        totalWeighted += data.average * data.coefficient;
        totalCoefficient += data.coefficient;
      });

      const overallAverage = totalCoefficient > 0 
        ? Math.round((totalWeighted / totalCoefficient) * 100) / 100 
        : 0;

      // Xếp loại
      const subjectAverages = {};
      Object.entries(scoresBySubject).forEach(([name, data]) => {
        subjectAverages[name] = data.average;
      });
      
      const classification = classifyAcademicPerformance(overallAverage, subjectAverages);

      return {
        student_id: student.id,
        student_code: student.code,
        student_name: student.full_name,
        subjects: scoresBySubject,
        overall_average: overallAverage,
        classification: classification
      };
    });

    // Sắp xếp theo điểm TB giảm dần
    results.sort((a, b) => b.overall_average - a.overall_average);

    res.json({
      class: classData,
      term: term,
      subjects: subjects.map(s => s.name),
      results: results
    });

  } catch (e) {
    console.error('Error generating report:', e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
