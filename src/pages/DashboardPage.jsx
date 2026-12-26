import React from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '@/components/dashboard/Sidebar';
import {
  Clock,
  Play,
  BookOpen,
  TrendingUp,
  Target,
  Folder,
  GraduationCap,
  Star,
  Zap,
  Rocket,
  Code,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Dashboard page with all features.
 * This is a placeholder that will integrate with Convex/Clerk later.
 */
export function DashboardPage() {
  const user = { name: 'Developer', coins: 2450, level: 12 };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />

      {/* Main content - scrollable with right margin for sidebar on desktop */}
      <main className="flex-1 overflow-y-auto bg-dark/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-light text-warm tracking-tight mb-1">
                Good {getGreeting()}, {user.name}
              </h1>
              <p className="text-slate/50 text-sm">
                Welcome back to your learning universe
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="glass-panel px-5 py-2.5 rounded-full flex items-center gap-3">
                <Star className="w-4 h-4 text-amber" />
                <span className="text-sm font-medium text-warm">{user.coins} Code Coins</span>
              </div>
              <Link
                to="/account/profile"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-slate/40 hover:text-teal transition-colors"
              >
                <UserIcon size={20} />
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            <StatCard
              label="Courses Completed"
              value="12"
              change="+2 this week"
              icon={BookOpen}
              color="#468D8B"
            />
            <StatCard
              label="Learning Streak"
              value="8 days"
              change="Keep it up!"
              icon={Clock}
              color="#FEAF76"
            />
            <StatCard
              label="Weekly Activity"
              value="14 hrs"
              change="+12% vs last week"
              icon={TrendingUp}
              color="#7483A8"
            />
            <StatCard
              label="Level"
              value={user.level}
              change="Experienced"
              icon={GraduationCap}
              color="#DA6D58"
            />
          </div>

          {/* Continue Learning */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium text-warm">Continue Learning</h2>
              <Link to="/learn" className="text-sm text-teal hover:underline">View all</Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <ContinueCourse
                title="Full Stack React Development"
                progress={65}
                color="#468D8B"
              />
              <ContinueCourse
                title="Creative Coding with Three.js"
                progress={40}
                color="#FEAF76"
              />
              <ContinueCourse
                title="Competitive Algorithms"
                progress={25}
                color="#DA6D58"
              />
            </div>
          </section>

          {/* Two column layout: Learning Progress + Weekly Activity */}
          <div className="grid lg:grid-cols-2 gap-8 mb-10">
            <LearningProgressCard />
            <WeeklyActivityCard />
          </div>

          {/* Upcoming Challenges */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium text-warm">Upcoming Challenges</h2>
              <Link to="/compete/challenges" className="text-sm text-teal hover:underline">
                View all challenges
              </Link>
            </div>
            <div className="space-y-4">
              <ChallengeItem
                title="Weekly JS Sprint"
                endsIn="2d 14h"
                participants="1,240"
                color="#468D8B"
              />
              <ChallengeItem
                title="CSS Battle: Neon Landscapes"
                endsIn="5d 03h"
                participants="890"
                color="#FEAF76"
              />
              <ChallengeItem
                title="React Performance Challenge"
                endsIn="1w 2d"
                participants="2,100"
                color="#DA6D58"
              />
            </div>
          </section>

          {/* Three column: Recent Projects + Recommended Courses + Achievements */}
          <div className="grid lg:grid-cols-3 gap-8">
            <RecentProjectsCard />
            <RecommendedCoursesCard />
            <AchievementsCard userCoins={user.coins} />
          </div>
        </div>
      </main>
    </div>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 18) return 'Afternoon';
  return 'Evening';
}

/* ----- Stat Card ----- */
function StatCard({ label, value, change, icon: Icon, color }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-sm">
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-xs">
          <TrendingUpSmall className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-medium text-warm">{value}</span>
      </div>
      <p className="text-xs text-slate/50 mt-1">{label}</p>
      <p className="text-[10px] text-teal mt-1">{change}</p>
    </div>
  );
}

function TrendingUpSmall() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

/* ----- Continue Course ----- */
function ContinueCourse({ title, progress, color }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-warm">{title}</h3>
        <span className="text-[10px] text-teal font-medium">{progress}%</span>
      </div>
      <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-3">
        <div
          className="h-full rounded-full"
          style={{ backgroundColor: color, width: `${progress}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate/50">
        <span>Continue course</span>
        <button className="text-teal hover:text-teal/90 flex items-center gap-1">
          <Play size={12} />
          <span className="text-[10px]">Resume</span>
        </button>
      </div>
    </div>
  );
}

/* ----- Learning Progress ----- */
function LearningProgressCard() {
  const progressData = [
    { name: 'HTML/CSS', value: 95 },
    { name: 'JavaScript', value: 78 },
    { name: 'React', value: 62 },
    { name: 'Node.js', value: 45 },
    { name: 'Three.js', value: 30 },
  ];

  return (
    <div className="card">
      <h2 className="text-lg font-medium text-warm mb-6">Learning Progress</h2>
      <div className="space-y-5">
        {progressData.map((item) => (
          <div key={item.name} className="flex items-center gap-4">
            <span className="w-16 text-sm text-slate/60">{item.name}</span>
            <div className="flex-1 bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal rounded-full transition-all duration-1000"
                style={{ width: `${item.value}%` }}
              />
            </div>
            <span className="w-10 text-right text-sm text-teal font-medium">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----- Weekly Activity ----- */
function WeeklyActivityCard() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const values = [2.5, 3.2, 4.1, 3.8, 5.0, 2.2, 1.5];
  const max = Math.max(...values);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-warm">Weekly Activity</h2>
        <span className="text-xs text-teal bg-teal/10 px-2 py-0.5 rounded">14 hrs</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {days.map((day, i) => {
          const height = (values[i] / max) * 100;
          return (
            <div key={day} className="flex flex-col items-center gap-2">
              <div
                className="w-full bg-white/10 rounded-t-lg h-full"
                style={{
                  height: `${height}%`,
                  background:
                    height > 60 ? '#468D8B' : height > 30 ? '#7483A8' : '#FEAF76',
                  transition: 'height 0.5s ease',
                }}
              />
              <span className="text-xs text-slate/50">{day}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----- Challenge Item ----- */
function ChallengeItem({ title, endsIn, participants, color }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-warm">{title}</h3>
        <span className="text-[10px] bg-white/10 text-teal px-2 py-1 rounded">
          {endsIn} left
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate/50 mb-4">
        <UsersSmall className="w-4 h-4" />
        <span>{participants} participants</span>
      </div>
      <Link
        to="/compete/challenges"
        className="w-full py-2.5 bg-white/5 hover:bg-teal/10 rounded-lg text-sm text-slate/300 hover:text-teal transition-colors text-center"
      >
        Join Challenge
      </Link>
    </div>
  );
}

function UsersSmall() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={2} />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

/* ----- Recent Projects ----- */
function RecentProjectsCard() {
  const projects = [
    { name: 'E-Commerce Dashboard', tech: 'React, Tailwind', progress: 100 },
    { name: '3D Portfolio Site', tech: 'Three.js, R3F', progress: 80 },
    { name: 'Task Manager API', tech: 'Node.js, PostgreSQL', progress: 45 },
  ];

  return (
    <div className="card">
      <h2 className="text-lg font-medium text-warm mb-6">Recent Projects</h2>
      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.name} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
            <div className="w-10 h-10 rounded-lg bg-teal/20 flex items-center justify-center text-teal">
              <Code size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-warm truncate">{p.name}</h4>
              <p className="text-[10px] text-slate/50 truncate">{p.tech}</p>
            </div>
            <span className="text-xs text-teal font-medium">{p.progress}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----- Recommended Courses ----- */
function RecommendedCoursesCard() {
  const courses = [
    { title: 'Advanced React Patterns', level: 'Advanced' },
    { title: 'WebGL & Shaders', level: 'Intermediate' },
    { title: 'System Design Basics', level: 'Beginner' },
  ];

  return (
    <div className="card">
      <h2 className="text-lg font-medium text-warm mb-6">Recommended for You</h2>
      <div className="space-y-4">
        {courses.map((c) => (
          <div key={c.title} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
            <div>
              <h4 className="text-sm font-medium text-warm truncate">{c.title}</h4>
              <span className="text-[10px] text-slate/50">{c.level}</span>
            </div>
            <Link
              to="/learn/courses"
              className="text-[10px] text-teal font-medium hover:text-teal/90 flex items-center gap-1"
            >
              Start <RocketSmall size={12} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function RocketSmall() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

/* ----- Achievements ----- */
function AchievementsCard({ userCoins }) {
  const achievements = [
    { title: 'First Steps', icon: Zap, earned: true, color: '#FEAF76' },
    { title: 'Code Explorer', icon: Code, earned: true, color: '#468D8B' },
    { title: 'Week Warrior', icon: Target, earned: false, color: '#7483A8' },
    { title: 'Speed Coder', icon: Rocket, earned: false, color: '#DA6D58' },
  ];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-warm">Achievements</h2>
        <span className="text-xs text-teal bg-teal/10 px-2 py-0.5 rounded">
          2/4 unlocked
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {achievements.map((a) => (
          <div
            key={a.title}
            className={cn(
              'p-3 rounded-lg flex items-center gap-3 border transition-colors',
              a.earned
                ? 'bg-teal/5 border-teal/20'
                : 'bg-white/5 border-white/10'
            )}
          >
            <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
              <a.icon className="w-4 h-4" style={{ color: a.color }} />
            </div>
            <div>
              <h4 className="text-xs font-medium text-warm">{a.title}</h4>
              <p className="text-[10px] text-slate/50">
                {a.earned ? 'Earned' : 'Locked'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardPage;
