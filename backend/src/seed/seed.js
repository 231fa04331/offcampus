// seed/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

const User = require('../models/User');
const Timetable = require('../models/Timetable');
const Notification = require('../models/Notification');
const MentorMatch = require('../models/MentorMatch');
const ResourceBooking = require('../models/ResourceBooking');
const Club = require('../models/Club');

const SAMPLE_USERS = [
  // admin
  {
    userId: 'admin001',
    name: 'Admin User',
    role: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    profile: { college: 'ByteXL University', year: 0, commuting: false }
  },
  // mentors
  {
    userId: 'mentor001',
    name: 'Riya Sharma',
    role: 'mentor',
    email: 'riya.mentor@example.com',
    password: 'mentor123',
    profile: { college: 'ByteXL University', year: 3, commuting: true, homeTown: 'Bangalore' }
  },
  {
    userId: 'mentor002',
    name: 'Arun Kumar',
    role: 'mentor',
    email: 'arun.mentor@example.com',
    password: 'mentor123',
    profile: { college: 'ByteXL University', year: 4, commuting: false }
  },
  // students
  {
    userId: 'stu001',
    name: 'Neha Patel',
    role: 'student',
    email: 'neha.student@example.com',
    password: 'student123',
    profile: { college: 'ByteXL University', year: 1, commuting: true, homeTown: 'Ahmedabad' }
  },
  {
    userId: 'stu002',
    name: 'Karan Singh',
    role: 'student',
    email: 'karan.student@example.com',
    password: 'student123',
    profile: { college: 'ByteXL University', year: 2, commuting: false }
  }
];

const SAMPLE_CLUBS = [
  {
    name: 'Computer Science Club',
    description: 'A club for computer science enthusiasts to learn and collaborate on projects.',
    category: 'technical',
    president: null, // Will be set to mentor001
    members: [],
    status: 'active',
    meetingSchedule: {
      day: 'Wednesday',
      time: '6:00 PM',
      location: 'Room 301'
    }
  },
  {
    name: 'Sports Club',
    description: 'Organize sports events and promote physical fitness among students.',
    category: 'sports',
    president: null, // Will be set to mentor002
    members: [],
    status: 'active',
    meetingSchedule: {
      day: 'Friday',
      time: '5:00 PM',
      location: 'Sports Ground'
    }
  },
  {
    name: 'Cultural Club',
    description: 'Celebrate diversity through cultural events and performances.',
    category: 'cultural',
    president: null, // Will be set to mentor001
    members: [],
    status: 'active',
    meetingSchedule: {
      day: 'Saturday',
      time: '4:00 PM',
      location: 'Auditorium'
    }
  },
  {
    name: 'Debate Club',
    description: 'Enhance public speaking and critical thinking skills through debates.',
    category: 'academic',
    president: null, // Will be set to mentor002
    members: [],
    status: 'active',
    meetingSchedule: {
      day: 'Thursday',
      time: '7:00 PM',
      location: 'Room 205'
    }
  }
];

const SAMPLE_TIMETABLE = [
  {
    userId: 'stu001',
    date: new Date(), // today
    slots: [
      { start: '09:00', end: '10:30', course: 'Calculus I', type: 'lecture' },
      { start: '11:00', end: '12:30', course: 'Physics Lab', type: 'lab' },
      { start: '14:00', end: '15:30', course: 'Introduction to CS', type: 'lecture' }
    ]
  },
  {
    userId: 'stu002',
    date: new Date(),
    slots: [
      { start: '08:30', end: '10:00', course: 'Chemistry', type: 'lecture' },
      { start: '10:30', end: '12:00', course: 'Data Structures', type: 'lecture' },
      { start: '13:30', end: '15:00', course: 'English Communication', type: 'lecture' }
    ]
  }
];

const SAMPLE_NOTIFICATIONS = [
  {
    userId: 'stu001',
    title: 'Class Cancelled',
    body: 'CS101 lecture at 9 AM is cancelled due to faculty emergency.',
    type: 'class',
    read: false
  },
  {
    userId: 'stu001',
    title: 'Campus Bus Delay',
    body: 'Bus route 3 will be 15 minutes late today.',
    type: 'transport',
    read: false
  },
  {
    userId: 'stu002',
    title: 'New Study Room Available',
    body: 'Room 402 is now free for booking.',
    type: 'general',
    read: false
  }
];

const SAMPLE_BOOKINGS = [
  {
    userId: 'stu001',
    resource: 'Study Room 401',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days later
    from: '10:00',
    to: '12:00',
    status: 'confirmed'
  },
  {
    userId: 'stu002',
    resource: 'Counselling Slot',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days later
    from: '14:00',
    to: '14:30',
    status: 'confirmed'
  }
];

async function createUsers() {
  for (const u of SAMPLE_USERS) {
    const exists = await User.findOne({ $or: [{ email: u.email }, { userId: u.userId }] });
    if (!exists) {
      const passwordHash = await bcrypt.hash(u.password, 10);
      await User.create({ ...u, passwordHash });
      console.log(`Created user ${u.userId}`);
    }
  }
}

async function createTimetables() {
  for (const t of SAMPLE_TIMETABLE) {
    const exists = await Timetable.findOne({ userId: t.userId, date: t.date });
    if (!exists) {
      await Timetable.create(t);
      console.log(`Timetable for ${t.userId} added`);
    }
  }
}

async function createNotifications() {
  for (const n of SAMPLE_NOTIFICATIONS) {
    await Notification.create({
      ...n,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log(`Notification for ${n.userId} added`);
  }
}

async function createBookings() {
  for (const b of SAMPLE_BOOKINGS) {
    const exists = await ResourceBooking.findOne({
      resource: b.resource,
      date: b.date,
      from: b.from,
      to: b.to
    });
    if (!exists) {
      await ResourceBooking.create(b);
      console.log(`Booking for ${b.userId} added`);
    }
  }
}

async function createClubs() {
  const mentors = await User.find({ role: 'mentor' });

  for (let i = 0; i < SAMPLE_CLUBS.length; i++) {
    const club = SAMPLE_CLUBS[i];
    const existing = await Club.findOne({ name: club.name });
    if (existing) continue;

    // Assign president based on index
    const president = mentors[i % mentors.length];
    club.president = president._id;

    await Club.create(club);
    console.log(`Club ${club.name} created with president ${president.name}`);
  }
}

async function createMentorMatches() {
  // Assign each student a random mentor if not already assigned
  const mentors = await User.find({ role: 'mentor' });
  const students = await User.find({ role: 'student' });

  for (const s of students) {
    const existing = await MentorMatch.findOne({ student: s._id, status: 'active' });
    if (existing) continue;

    const mentor = mentors[Math.floor(Math.random() * mentors.length)];
    await MentorMatch.create({
      student: s._id,
      mentor: mentor._id,
      status: 'active'
    });
    console.log(`Mentor ${mentor.userId} assigned to student ${s.userId}`);
  }
}

async function seed() {
  try {
    await connectDB();

  await Promise.all([
    createUsers(),
    createTimetables(),
    createNotifications(),
    createBookings(),
    createClubs(),
    createMentorMatches()
  ]);
    // hello

    console.log('✅ Seeding completed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error', err);
    process.exit(1);
  }
}

seed();