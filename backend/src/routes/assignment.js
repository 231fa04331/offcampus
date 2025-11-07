const router = require('express').Router();
const Assignment = require('../models/Assignment');
const Notification = require('../models/Notification');
const User = require('../models/User');
// File upload can be handled via cloud storage (AWS S3, Cloudinary, etc.)
// For now, we'll accept file URLs

/* ---------- Create assignment (mentors only) ---------- */
router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can create assignments' });
    }

    const { title, description, course, dueDate, maxMarks } = req.body;
    const assignment = await Assignment.create({
      title,
      description,
      course,
      mentor: req.user._id,
      dueDate,
      maxMarks: maxMarks || 100
    });

    // FIXED: Notify only students assigned to this mentor
    const students = await User.find({ 
      role: 'student',
      mentor: req.user._id
    });
    
    if (students.length > 0) {
      const notifications = students.map(student => ({
        user: student._id,
        title: 'New Assignment',
        message: `New assignment: ${title} for ${course}. Due: ${new Date(dueDate).toLocaleDateString()}`,
        type: 'assignment'
      }));
      await Notification.insertMany(notifications);
    }

    res.status(201).json({ assignment });
  } catch (e) {
    next(e);
  }
});

/* ---------- Get assignments (students see only assigned mentor's assignments, mentors see their own) ---------- */
router.get('/', async (req, res, next) => {
  try {
    let assignments;
    if (req.user.role === 'mentor') {
      assignments = await Assignment.find({ mentor: req.user._id })
        .populate('submissions.student', 'userId name')
        .sort({ dueDate: 1 })
        .lean();
    } else if (req.user.role === 'student') {
      // FIXED: Only show assignments from student's assigned mentor
      const student = await User.findById(req.user.id);
      if (!student.mentor) {
        return res.json({ assignments: [], message: 'No mentor assigned yet' });
      }
      
      assignments = await Assignment.find({ 
        mentor: student.mentor,
        status: 'active' 
      })
        .populate('mentor', 'userId name')
        .sort({ dueDate: 1 })
        .lean();
        
      // Add student's submission status to each assignment
      assignments = assignments.map(assignment => ({
        ...assignment,
        mySubmission: assignment.submissions.find(
          sub => sub.student.toString() === req.user.id
        )
      }));
    } else {
      // Admin can see all
      assignments = await Assignment.find({ status: 'active' })
        .populate('mentor', 'userId name')
        .sort({ dueDate: 1 })
        .lean();
    }
    res.json({ assignments });
  } catch (e) {
    next(e);
  }
});

/* ---------- Submit assignment (students only) ---------- */
router.post('/:id/submit', async (req, res, next) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can submit assignments' });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const existingSubmission = assignment.submissions.find(
      s => s.student.toString() === req.user._id.toString()
    );

    const submissionData = {
      student: req.user._id,
      fileUrl: req.body.fileUrl || req.body.file,
      submittedAt: new Date(),
      status: new Date() > assignment.dueDate ? 'late' : 'submitted'
    };

    if (existingSubmission) {
      existingSubmission.fileUrl = submissionData.fileUrl;
      existingSubmission.submittedAt = submissionData.submittedAt;
      existingSubmission.status = submissionData.status;
    } else {
      assignment.submissions.push(submissionData);
    }

    await assignment.save();

    // Notify mentor
    await Notification.create({
      userId: assignment.mentor.userId || assignment.mentor.toString(),
      title: 'Assignment Submitted',
      body: `${req.user.name} submitted ${assignment.title}`,
      type: 'assignment'
    });

    res.json({ message: 'Assignment submitted successfully' });
  } catch (e) {
    next(e);
  }
});

/* ---------- Grade assignment (mentors only) ---------- */
router.patch('/:id/grade/:submissionId', async (req, res, next) => {
  try {
    if (req.user.role !== 'mentor') {
      return res.status(403).json({ message: 'Only mentors can grade assignments' });
    }

    const { marks, feedback } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    if (assignment.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your assignment' });
    }

    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    submission.marks = marks;
    submission.feedback = feedback;
    submission.status = 'graded';
    await assignment.save();

    // Notify student
    const student = await User.findById(submission.student);
    if (student) {
      await Notification.create({
        userId: student.userId,
        title: 'Assignment Graded',
        body: `Your assignment ${assignment.title} has been graded. Marks: ${marks}/${assignment.maxMarks}`,
        type: 'assignment'
      });
    }

    res.json({ message: 'Assignment graded successfully' });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

